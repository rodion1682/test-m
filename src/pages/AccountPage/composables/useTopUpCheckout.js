import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCountriesStore } from '@/stores/preferences/countries'
import { useCurrencyStore } from '@/stores/preferences/currency'
import { useSettingsStore } from '@/stores/preferences/settings'
import { useTopUpStore } from '@/stores/commerce/topup'
import { useUserStore } from '@/stores/account/user'
import { useStaticPages } from '@/composables/useStaticPages'
import { useToast } from '@/composables/useToast'
import { normalizeSavedPhone, phoneErrorKey } from '@/utils/phoneNumber'

const fieldKeys = {
  firstName: 'name',
  lastName: 'surname',
  zipCode: 'postCode',
}
export function useTopUpCheckout(isOpen) {
  const countriesStore = useCountriesStore()
  const currency = useCurrencyStore()
  const settings = useSettingsStore()
  const topup = useTopUpStore()
  const user = useUserStore()
  const { ensurePages } = useStaticPages()
  const { t } = useI18n()
  const toast = useToast()

  const initializing = ref(false)
  const submitting = ref(false)
  const formErrors = ref({})
  const termsAccepted = ref(false)
  const saveData = ref(false)
  const selectedMethodId = ref(null)

  const countryOptions = computed(() =>
    countriesStore.countries.map(country => ({
      value: country.id,
      label: country.title,
    })),
  )
  const billing = computed(() => {
    const profile = saveData.value ? user.user : null
    const draft = topup.checkoutFormData
    return {
      name: profile?.name ?? '',
      surname: profile?.surname ?? '',
      phone: normalizeSavedPhone(profile?.phone),
      country: profile?.country_id ?? '',
      city: profile?.city ?? '',
      address: profile?.address ?? '',
      postCode: profile?.zip ?? '',
      ...draft,
      email: user.userEmail || draft.email || '',
    }
  })
  const phoneIssue = computed(() => phoneErrorKey(billing.value.phone))
  const details = computed(() => ({
    ...billing.value,
    firstName: billing.value.name,
    lastName: billing.value.surname,
    zipCode: billing.value.postCode,
  }))
  const errors = computed(() => ({
    ...formErrors.value,
    firstName: formErrors.value.name,
    lastName: formErrors.value.surname,
    zipCode: formErrors.value.postCode,
  }))
  const fiatDisplay = computed(() => currency.formatPrice(topup.payableAmount))
  const method = computed(() => {
    const paymentMethods = settings.paymentMethods || []
    return (
      paymentMethods.find(item => item.id === selectedMethodId.value) ||
      paymentMethods[0] ||
      null
    )
  })
  const isBlik = computed(
    () => String(method.value?.code || '').toLowerCase() === 'blik',
  )
  const unavailable = computed(
    () => initializing.value || submitting.value || !settings.isCurrentCurrency,
  )
  const submitDisabled = computed(
    () =>
      unavailable.value ||
      !termsAccepted.value ||
      !topup.tokens ||
      (settings.hasManagedPaymentMethods && !method.value),
  )

  watch(
    isOpen,
    async (open, _, onCleanup) => {
      if (!open) return

      let active = true
      onCleanup(() => {
        active = false
        initializing.value = false
        topup.resetCheckoutFormData()
      })
      topup.setPaymentType('card')
      termsAccepted.value = false
      saveData.value = false
      topup.resetCheckoutFormData()
      formErrors.value = {}
      initializing.value = true
      try {
        await Promise.all([
          countriesStore.fetchCountries(),
          ensurePages(),
          !user.user ? user.fetchProfile() : Promise.resolve(),
          !settings.settings ? settings.fetchSettings() : Promise.resolve(),
        ])
      } catch {
        if (active)
          toast.error(t('Failed to load necessary data for checkout.'))
      } finally {
        if (active) initializing.value = false
      }
    },
    { immediate: true },
  )

  watch(saveData, () => {
    if (formErrors.value.phone) validateField('phone')
  })

  function updateField(field, value) {
    topup.setCheckoutFormData({ [fieldKeys[field] || field]: value })
    if (field === 'phone' && formErrors.value.phone) validateField(field)
  }

  function validateField(field) {
    if (field === 'phone')
      formErrors.value.phone = phoneIssue.value ? t(phoneIssue.value) : ''
  }

  function pickMethod(id) {
    if (method.value?.id !== id) termsAccepted.value = false
    selectedMethodId.value = id
  }

  async function switchCurrency(methodId, code, hide) {
    hide?.()
    pickMethod(methodId)
    const previousCode = currency.currentCurrencyCode
    await currency.changeCurrency(code)
    if (currency.currentCurrencyCode !== previousCode) {
      topup.setAmount(null)
      formErrors.value = {}
    }
  }

  function validate() {
    const errors = {}
    const data = billing.value
    const amount = Number(topup.amount)
    const payable = topup.payableAmount
    const minimum = settings.minTopUpAmount
    const maximum = settings.maxTopUpAmount

    if (!amount || amount < minimum || payable < minimum)
      errors.amount = t('topup_min_fiat', {
        amount: currency.formatPrice(minimum),
      })
    else if (!currency.supportsTopUpPrecision(amount))
      errors.amount = t('topup_invalid_precision', {
        step: currency.formatPrice(currency.topUpStep),
      })
    else if (maximum > 0 && (amount > maximum || payable > maximum))
      errors.amount = t('topup_max_fiat', {
        amount: currency.formatPrice(maximum),
      })

    const requiredDetails = [
      ['name', t('Name is required')],
      ['surname', t('Surname is required')],
      ['country', t('Country is required')],
      ['city', t('City is required')],
      ['address', t('Address is required')],
      ['postCode', t('Zip Code is required')],
    ]
    for (const [field, message] of requiredDetails) {
      if (!data[field]) errors[field] = message
    }

    if (phoneIssue.value) errors.phone = t(phoneIssue.value)
    if (!termsAccepted.value)
      errors.termsAccepted = t('Please accept the terms and privacy policy')
    if (settings.hasManagedPaymentMethods && !method.value)
      errors.general = t('checkout_topup_no_payment_methods')

    formErrors.value = errors
    const first = Object.values(errors)[0]
    if (first) toast.error(first)
    return !first
  }

  async function submit() {
    if (unavailable.value || !validate()) return

    submitting.value = true
    formErrors.value = {}

    try {
      const result = await topup.checkout({
        ...billing.value,
        phone: billing.value.phone.trim(),
        currency: currency.currentCurrency?.code || 'EUR',
        ...(saveData.value ? { saveData: true } : {}),
        ...(method.value?.id ? { payment_method_id: method.value.id } : {}),
      })
      if (result?.redirect_url) {
        window.location.href = result.redirect_url
      } else if (result?.status === 'ERROR') {
        showError(result.message || t('checkout_topup_payment_failed'))
      } else {
        throw new Error('No redirect URL received')
      }
    } catch (error) {
      const apiErrors = error?.response?.data?.errors
      if (apiErrors) {
        for (const [field, messages] of Object.entries(apiErrors))
          formErrors.value[field] = messages[0]
      } else {
        showError(topup.error || t('checkout_topup_payment_failed'))
      }
    } finally {
      submitting.value = false
    }
  }

  function showError(message) {
    formErrors.value.general = message
    toast.error(message)
  }

  return {
    user,
    currency,
    settings,
    topup,
    countryOptions,
    details,
    errors,
    fiatDisplay,
    isBlik,
    method,
    termsAccepted,
    saveData,
    submitDisabled,
    updateField,
    validateField,
    pickMethod,
    switchCurrency,
    submit,
  }
}
