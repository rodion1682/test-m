import { defineStore } from 'pinia'
import axios from '@/plugins/axios'
import { useAuthStore } from '../session/auth'
import { useOrderStore } from './order'
import { useCurrencyStore } from '../preferences/currency'

const cartReads = new WeakMap()

async function loadCart(cart, requestId, currencyCode) {
  try {
    const { data } = await axios.get('/cart/contents')
    if (
      requestId !== cart.requestId ||
      currencyCode !== useCurrencyStore().currentCurrencyCode
    )
      return false

    if (data.status !== 'OK' || !Array.isArray(data.cart)) {
      throw new Error('Invalid cart response')
    }

    cart.items = data.cart
    cart.loadedCurrency = currencyCode
    return true
  } catch (error) {
    if (requestId === cart.requestId) {
      cart.error = error.message
      cart.loadError = true
      cart.items = []
      cart.loadedCurrency = null
    }
    return false
  } finally {
    if (requestId === cart.requestId) {
      cartReads.delete(cart)
      cart.loading = false
    }
  }
}

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
    loadError: false,
    loadedCurrency: null,
    requestId: 0,
    sessionRevision: 0,
  }),
  getters: {
    itemQuantity:
      state =>
      (id, type = 'product') => {
        const line = (state.items || []).find(
          item =>
            Number(item.item_id) === Number(id) &&
            String(item.type || item.product_type || 'product') ===
              String(type || 'product'),
        )
        return Math.max(0, Number(line?.count) || 0)
      },
    cartTotal: state => {
      if (!state.items || !Array.isArray(state.items)) return 0
      return state.items.reduce((total, item) => {
        return total + item.item.price_points * item.count
      }, 0)
    },
    cartCount: state => {
      if (!state.items || !Array.isArray(state.items)) return 0
      return state.items.length
    },
    formattedItems: state => {
      if (!state.items || !Array.isArray(state.items)) return []
      return state.items.map(cartItem => ({
        id: cartItem.item_id,
        name: cartItem.item.title,
        price: cartItem.item.price_points,
        quantity: cartItem.count,
        type: cartItem.type || cartItem.product_type || 'product',
        image_url: cartItem.item.img_url || cartItem.item.image_url,
        cartId: cartItem.id,
        productId: cartItem.item_id,
      }))
    },
  },
  actions: {
    resetCart() {
      this.requestId++
      this.sessionRevision++
      this.items = []
      this.loading = false
      this.error = null
      this.loadError = false
      this.loadedCurrency = null
      cartReads.delete(this)
    },
    async fetchCart() {
      if (!useAuthStore().isAuthenticated) {
        this.resetCart()
        return false
      }

      const currencyCode = useCurrencyStore().currentCurrencyCode
      const active = cartReads.get(this)
      if (active?.currencyCode === currencyCode) return active.promise

      const requestId = ++this.requestId
      this.loading = true
      this.error = null
      this.loadError = false
      const promise = Promise.resolve().then(() =>
        loadCart(this, requestId, currencyCode),
      )
      cartReads.set(this, { currencyCode, promise })
      return promise
    },
    async addToCart(productId, count = 1, type = 'product') {
      const sessionRevision = this.sessionRevision
      const auth = useAuthStore()
      if (
        auth.isAuthenticated &&
        (this.loadedCurrency !== useCurrencyStore().currentCurrencyCode ||
          cartReads.has(this))
      ) {
        const loaded = await this.fetchCart()
        if (!loaded || sessionRevision !== this.sessionRevision) {
          return {
            success: false,
            code: 'cart_error_add',
            requiresSignIn: !auth.isAuthenticated,
          }
        }
      }

      this.loading = true
      this.error = null
      try {
        const safeCount = Math.max(1, Number(count) || 1)
        const nextCount = this.itemQuantity(productId, type) + safeCount

        const response = await axios.post('/cart/add', {
          id: productId,
          count: nextCount,
          type,
        })
        if (sessionRevision !== this.sessionRevision)
          return { success: false, code: 'cart_error_add' }

        if (response.data.status === 'OK') {
          this.requestId++
          cartReads.delete(this)
          this.items = response.data.cart || []
          return { success: true, code: 'cart_item_added' }
        } else {
          this.error = response.data.message
          return { success: false, message: response.data.message }
        }
      } catch (error) {
        if (error.response?.status === 401)
          return {
            success: false,
            requiresSignIn: true,
            code: 'cart_error_add',
          }
        if (sessionRevision !== this.sessionRevision)
          return { success: false, code: 'cart_error_add' }

        this.error = error.response?.data?.message || null
        return {
          success: false,
          message: this.error,
          code: this.error ? null : 'cart_error_add',
        }
      } finally {
        if (sessionRevision === this.sessionRevision) this.loading = false
      }
    },
    async removeFromCart(productId, type = 'product') {
      const sessionRevision = this.sessionRevision
      this.loading = true
      this.error = null
      try {
        const response = await axios.post('/cart/remove', {
          id: productId,
          type,
        })
        if (sessionRevision !== this.sessionRevision)
          return { success: false, code: 'cart_error_remove' }

        if (response.data.status === 'OK') {
          this.requestId++
          cartReads.delete(this)
          this.items = response.data.cart || []
          return { success: true, code: 'cart_item_removed' }
        }

        this.error = response.data.message
        return { success: false, message: this.error }
      } catch (error) {
        if (error.response?.status === 401)
          return {
            success: false,
            requiresSignIn: true,
            code: 'cart_error_remove',
          }
        if (sessionRevision !== this.sessionRevision)
          return { success: false, code: 'cart_error_remove' }

        this.error = error.response?.data?.message || null
        return {
          success: false,
          message: this.error,
          code: this.error ? null : 'cart_error_remove',
        }
      } finally {
        if (sessionRevision === this.sessionRevision) this.loading = false
      }
    },
    async clearCart() {
      this.loading = true
      this.error = null
      try {
        const response = await axios.post('/cart/clear')
        if (response.data.status === 'OK') {
          this.items = []
          return { success: true, code: 'cart_cleared' }
        } else {
          this.error = response.data.message
          return { success: false, message: response.data.message }
        }
      } catch (error) {
        this.error = error.response?.data?.message || null
        return {
          success: false,
          message: this.error,
          code: this.error ? null : 'cart_error_clear',
        }
      } finally {
        this.loading = false
      }
    },
    async submitOrder(orderData) {
      const orderStore = useOrderStore()
      this.loading = true
      this.error = null

      try {
        const success = await orderStore.checkout(orderData)

        if (success) {
          this.items = [] // Clear cart on success
          return { success: true, code: 'order_processed_successfully' }
        }

        // A checkout rejection does not invalidate the loaded cart.
        const message = orderStore.error || null
        return {
          success: false,
          message,
          code: message ? null : 'order_processing_failed',
        }
      } catch (error) {
        const message = error.message || null
        return {
          success: false,
          message,
          code: message ? null : 'An unexpected error occurred',
        }
      } finally {
        this.loading = false
      }
    },
    async setCartItemQuantity(productId, count, type = 'product') {
      const safeCount = Math.max(0, Number(count) || 0)
      if (safeCount <= 0) {
        return this.removeFromCart(productId, type)
      }

      this.loading = true
      this.error = null
      try {
        const response = await axios.post('/cart/add', {
          id: productId,
          count: safeCount,
          type,
        })

        if (response.data.status === 'OK') {
          this.items = response.data.cart || []
          return { success: true, message: 'Cart updated' }
        }

        this.error = response.data.message
        return { success: false, message: response.data.message }
      } catch (error) {
        this.error = error.response?.data?.message || 'Error updating cart item'
        return { success: false, message: this.error }
      } finally {
        this.loading = false
      }
    },
  },
})
