import { defineStore } from 'pinia'
import { fetchHistory, forgetHistory } from './historyRequest'

export const useTransactionStore = defineStore('transaction', {
  state: () => ({
    allTransactions: [],
    loading: false,
    error: null,
    currentPage: 1,
    perPage: 5,
  }),
  getters: {
    totalPages() {
      return Math.ceil(this.allTransactions.length / this.perPage)
    },
    transactions() {
      const start = (this.currentPage - 1) * this.perPage
      const end = start + this.perPage
      return this.allTransactions.slice(start, end)
    },
  },
  actions: {
    fetchTransactions() {
      return fetchHistory(
        this,
        'deposits/history/topup',
        'allTransactions',
        'Failed to fetch transactions',
      )
    },
    resetHistory() {
      forgetHistory(this)
      this.allTransactions = []
      this.currentPage = 1
      this.loading = false
      this.error = null
    },
    setCurrentPage(page) {
      this.currentPage = page
    },
  },
})
