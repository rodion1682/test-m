import { defineStore } from 'pinia'
import axios from '@/plugins/axios'
import i18n from '@/plugins/i18n'

import { fetchHistory, forgetHistory } from '../account/historyRequest'

export const useOrderStore = defineStore('order', {
  state: () => ({
    allOrders: [],
    loading: false,
    error: null,
    currentPage: 1,
    perPage: 5,
  }),
  getters: {
    totalPages() {
      return Math.ceil(this.allOrders.length / this.perPage)
    },
    orders() {
      const start = (this.currentPage - 1) * this.perPage
      const end = start + this.perPage
      return this.allOrders.slice(start, end)
    },
  },
  actions: {
    fetchOrderHistory() {
      return fetchHistory(
        this,
        'purchase/history',
        'allOrders',
        'Failed to fetch order history',
      )
    },
    resetHistory() {
      forgetHistory(this)
      this.allOrders = []
      this.currentPage = 1
      this.loading = false
      this.error = null
    },
    setCurrentPage(page) {
      this.currentPage = page
    },
    async checkout(checkoutData) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.post('orders/checkout', checkoutData, {
          timeout: 60000,
          paymentRequest: true,
        })
        if (response.data.status === 'OK') {
          this.resetHistory()
          if (response.data.redirect_url) {
            window.location.href = response.data.redirect_url
          }
          return true
        } else {
          throw new Error(response.data.message || 'Checkout failed')
        }
      } catch (error) {
        const problem = error.response?.data
        const nicknameNotFound =
          problem?.transkey === 'nickname_not_found' ||
          problem?.message ===
            'Unable to find your nickname on Minecraft server! Please try another name.'
        this.error = nicknameNotFound
          ? i18n.global.t('checkout_nickname_not_found')
          : error.userMessage || i18n.global.t('checkout_topup_payment_failed')
        return false
      } finally {
        this.loading = false
      }
    },
  },
})
