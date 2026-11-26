import { defineStore } from 'pinia'
import axios from '@/plugins/axios'
import { useLanguageStore } from './preferences/language'

const pageListRequests = new WeakMap()

export const useStaticStore = defineStore('static', {
  state: () => ({
    pages: [],
    pagesLanguageId: undefined,
    pagesLoading: false,
    pagesError: null,
    currentPage: null,
    pageRequestId: 0,
    socialLinks: [],
    loading: false,
    error: null,
  }),

  getters: {
    termsPage: state => state.pages.find(page => page.is_terms),
    privacyPage: state => state.pages.find(page => page.is_privacy),
    cookiePage: state =>
      state.pages.find(page =>
        ['cookie-policy', 'cookie-notice'].includes(page?.slug),
      ) ??
      state.pages.find(page => page?.title?.toLowerCase().includes('cookie')),
  },

  actions: {
    ensurePages() {
      if (
        !this.pagesLoading &&
        !this.pagesError &&
        this.pagesLanguageId === useLanguageStore().currentLanguageId
      )
        return
      return this.fetchPages()
    },

    fetchPages() {
      const languageId = useLanguageStore().currentLanguageId
      const pending = pageListRequests.get(this)
      if (pending && pending.languageId === languageId) return pending.promise

      this.pagesLoading = true
      this.pagesError = null
      const request = { languageId }
      request.promise = axios
        .get('/static-pages', { params: { lang_id: languageId } })
        .then(({ data }) => {
          if (pageListRequests.get(this) !== request) return
          if (data.status !== 'OK' || !Array.isArray(data.payload))
            throw new Error('Invalid managed pages response')
          this.pages = data.payload
          this.pagesLanguageId = languageId
        })
        .catch(error => {
          if (pageListRequests.get(this) !== request) return
          this.pagesError = 'Failed to fetch pages'
          console.error('Error fetching pages:', error)
        })
        .finally(() => {
          if (pageListRequests.get(this) !== request) return
          pageListRequests.delete(this)
          this.pagesLoading = false
        })

      pageListRequests.set(this, request)
      return request.promise
    },

    async fetchPageById(identifier, { languageId, signal } = {}) {
      const requestId = ++this.pageRequestId
      this.loading = true
      this.error = null
      this.currentPage = null
      try {
        const { data } = await axios.get(
          `/static-pages/${encodeURIComponent(identifier)}`,
          {
            signal,
            params: languageId == null ? undefined : { lang_id: languageId },
          },
        )
        if (requestId !== this.pageRequestId || signal?.aborted) return
        if (
          data.status !== 'OK' ||
          !data.payload ||
          typeof data.payload.title !== 'string'
        ) {
          throw new Error('Invalid managed page response')
        }
        this.currentPage = data.payload
      } catch (error) {
        if (requestId !== this.pageRequestId || signal?.aborted) return
        if (error.response?.status === 404) return 'not-found'
        this.error = 'Failed to fetch page'
      } finally {
        if (requestId === this.pageRequestId) this.loading = false
      }
    },
  },
})
