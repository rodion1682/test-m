import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/plugins/axios'
import i18n from '@/plugins/i18n'
import { useCurrencyStore } from '../preferences/currency'

export const useTopUpStore = defineStore('topup', () => {
  const packId = ref(null)
  const amount = ref(null)
  const currencyStore = useCurrencyStore()
  const preview = computed(() => currencyStore.previewFiatTopUp(amount.value))
  const tokens = computed(() => preview.value.points)
  const payableAmount = computed(() => preview.value.fiat)
  const paymentType = ref('card')
  const isLoading = ref(false)
  const error = ref('')
  const redirectUrl = ref('')
  const depositId = ref(null)
  const depositStatus = ref(null)

  const checkoutFormData = ref({})

  const setPaymentType = value => {
    paymentType.value = value
  }

  const setPackId = value => {
    packId.value = value
    error.value = ''
  }

  const setAmount = value => {
    amount.value = value
    error.value = ''
  }

  const validateAmount = async () => {
    try {
      isLoading.value = true

      if (!amount.value && !packId.value && !tokens.value) {
        error.value =
          'Please enter a valid amount, select a pack, or specify tokens'
        return false
      }

      if (amount.value && (isNaN(amount.value) || amount.value <= 0)) {
        error.value = 'Please enter a valid amount'
        return false
      }

      return true
    } catch (err) {
      error.value = err.response?.data?.message || 'Invalid amount'
      return false
    } finally {
      isLoading.value = false
    }
  }

  // Add a setter for the checkout form data
  const setCheckoutFormData = data => {
    checkoutFormData.value = { ...checkoutFormData.value, ...data }
  }

  const checkout = async data => {
    try {
      isLoading.value = true
      error.value = ''

      const checkoutData = {
        ...data,
        amount: payableAmount.value,
        amount_type: 'fiat',
        fiatAmount: payableAmount.value,
        currency: data.currency, // Pass fiat currency
        paymentType: paymentType.value,
      }

      // Remove pack_id if it's not relevant, or adjust as needed
      if (packId.value) {
        checkoutData.pack_id = packId.value
      }

      const response = await api.post('deposits/checkout', checkoutData, {
        timeout: 60000,
        paymentRequest: true,
      })

      if (response.data.status === 'OK' && response.data.redirect_url) {
        redirectUrl.value = response.data.redirect_url

        // Extract deposit ID from the redirect URL if possible
        try {
          const urlParams = new URLSearchParams(
            new URL(redirectUrl.value).search,
          )
          const orderId = urlParams.get('order')
          if (orderId) {
            depositId.value = orderId
          }
        } catch (parseErr) {
          console.error('Error parsing redirect URL:', parseErr)
        } finally {
          // Clear checkout form data after successful checkout
          resetCheckoutFormData()
        }

        return response.data
      } else {
        throw new Error(response.data.message || 'Checkout failed')
      }
    } catch (err) {
      error.value =
        err.userMessage || i18n.global.t('checkout_topup_payment_failed')
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const checkDepositStatus = async (id, signal) => {
    const { data } = await api.get('orders/history', {
      params: { deposit_id: id },
      signal,
    })
    const rows = data.payload
    const status =
      data.status === 'OK' && Array.isArray(rows) && rows.length === 1
        ? rows[0]?.status
        : null
    if (!status) throw new Error('Payment status is unavailable')
    depositStatus.value = String(status).toLowerCase()
    return depositStatus.value
  }

  const resetCheckoutFormData = () => {
    checkoutFormData.value = {}
  }

  const reset = () => {
    packId.value = null
    amount.value = null
    error.value = ''
    redirectUrl.value = ''
    depositId.value = null
    depositStatus.value = null
    paymentType.value = 'card'
    resetCheckoutFormData() // Also reset checkout form data on full reset
  }

  const clearError = () => {
    error.value = ''
  }

  return {
    amount,
    packId,
    tokens,
    payableAmount,
    isLoading,
    error,
    redirectUrl,
    depositId,
    depositStatus,
    // Expose checkoutFormData and its setter
    checkoutFormData,
    setCheckoutFormData,
    paymentType,
    setPackId,
    setAmount,
    setPaymentType,
    validateAmount,
    checkout,
    checkDepositStatus,
    reset,
    clearError,
    resetCheckoutFormData,
  }
})
