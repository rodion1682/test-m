import { defineStore } from 'pinia'
import axios from '@/plugins/axios'

async function readList(path, params, signal) {
  const { data } = await axios.get(path, { params, signal })
  if (data.status !== 'OK' || !Array.isArray(data.payload)) {
    throw new Error('Invalid catalogue response')
  }
  return data.payload
}

export const useProductStore = defineStore('product', {
  state: () => ({
    products: [],
    packs: [],
    categories: [],
    loading: false,
    error: false,
    categoriesLoading: false,
    categoriesError: false,
    listRequest: 0,
    categoryRequest: 0,
  }),

  actions: {
    fetchProducts(categoryId, signal, sort, search) {
      return this.fetchItems(
        'products',
        { category_id: categoryId, sort, search },
        signal,
      )
    },

    fetchPacks(signal, sort, search) {
      return this.fetchItems('packs', { sort, search }, signal)
    },

    async fetchItems(resource, params, signal) {
      const request = ++this.listRequest
      this.loading = true
      this.error = false
      try {
        const items = await readList('/' + resource, params, signal)
        if (request === this.listRequest && !signal?.aborted)
          this[resource] = items
      } catch {
        if (request === this.listRequest && !signal?.aborted) this.error = true
      } finally {
        if (request === this.listRequest) this.loading = false
      }
    },

    async fetchCategories(signal) {
      const request = ++this.categoryRequest
      this.categoriesLoading = true
      this.categoriesError = false
      try {
        const categories = await readList('/categories', undefined, signal)
        if (request === this.categoryRequest && !signal?.aborted)
          this.categories = categories
      } catch {
        if (request === this.categoryRequest && !signal?.aborted)
          this.categoriesError = true
      } finally {
        if (request === this.categoryRequest) this.categoriesLoading = false
      }
    },
  },
})
