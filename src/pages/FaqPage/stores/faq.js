import { defineStore } from 'pinia'
import axios from '@/plugins/axios'

export const useFaqStore = defineStore('faq', {
  state: () => ({
    faqs: [],
    loading: false,
    error: null,
    requestId: 0,
  }),
  getters: {
    faqCategories: state => {
      const categories = [...new Set(state.faqs.map(faq => faq.category))]
      return categories.map(name => ({
        name,
        faqs: state.faqs.filter(faq => faq.category === name),
      }))
    },
  },
  actions: {
    async fetchFaqs({ languageId, signal } = {}) {
      const requestId = ++this.requestId
      this.loading = true
      this.error = null
      this.faqs = []
      try {
        const { data } = await axios.get('/faq', {
          signal,
          params: languageId == null ? undefined : { lang_id: languageId },
        })
        if (requestId !== this.requestId || signal?.aborted) return
        if (data.status !== 'OK' || !Array.isArray(data.payload)) {
          throw new Error('Invalid FAQ response')
        }
        this.faqs = data.payload
      } catch (error) {
        if (requestId === this.requestId && !signal?.aborted)
          this.error = error.message
      } finally {
        if (requestId === this.requestId) this.loading = false
      }
    },
  },
})
