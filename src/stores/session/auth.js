import { defineStore } from 'pinia'
import axios from '@/plugins/axios'
import { useCartStore } from '../commerce/cart'
import { useOrderStore } from '../commerce/order'
import { useTransactionStore } from '../account/transaction'
import { useUserStore } from '../account/user'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    isLoading: false,
    error: null,
    isAuthenticated: false,
    emailVerified: false,
    authCheckedOnce: false,
    sessionExpired: false, // Flag to prevent multiple session expired notifications
    continuingAction: false,
  }),

  actions: {
    clearError() {
      this.error = null
    },

    // Helper method to clear all auth-related state
    clearAuthState() {
      // Update store state
      this.isAuthenticated = false
      this.emailVerified = false

      // Clear localStorage auth data
      localStorage.removeItem('auth_session')
      localStorage.removeItem('token')

      // Reset related stores
      const userStore = useUserStore()
      userStore.$reset()
      useCartStore().resetCart()
      useOrderStore().resetHistory()
      useTransactionStore().resetHistory()
    },

    async checkAuth() {
      this.isLoading = true
      this.error = null

      try {
        const response = await axios.get('/is-auth')

        if (response.data.status === 'OK') {
          if (response.data.authenticated) {
            // User is authenticated according to the server
            this.isAuthenticated = true
            this.emailVerified = response.data.emailVerified || false
            this.sessionExpired = false // Reset session expired flag
            localStorage.setItem('auth_session', 'true')

            // Update token if provided in response (check both common field names)
            const token = response.data.access_token || response.data.token
            if (token) {
              localStorage.setItem('token', token)
            }
          } else {
            // User is NOT authenticated according to the server
            // Clear all auth state to keep frontend and backend in sync
            this.clearAuthState()
          }
        } else {
          // Error response from server
          this.error = response.data.message || 'Authentication check failed'
          this.clearAuthState()
        }

        this.authCheckedOnce = true // Mark as checked
        return this.isAuthenticated
      } catch (error) {
        // Network error or other issues
        console.error('Error checking auth status:', error)

        if (error.response?.status === 401 || error.response?.status === 403) {
          this.clearAuthState()
          this.authCheckedOnce = true
        } else {
          this.error = 'Unable to verify authentication status'
        }
        return this.isAuthenticated
      } finally {
        this.isLoading = false
      }
    },

    async login(email, password) {
      this.clearError()
      this.isLoading = true

      try {
        const response = await axios.post('/login', {
          username: email,
          password,
        })

        if (response.data.status === 'OK') {
          this.authCheckedOnce = true
          this.isAuthenticated = true
          this.sessionExpired = false // Reset session expired flag
          localStorage.setItem('auth_session', 'true')

          // Save the Sanctum token if provided (check both common field names)
          const token = response.data.access_token || response.data.token
          if (token) {
            localStorage.setItem('token', token)
          }

          // Check if email is verified
          if (response.data.emailVerified !== undefined) {
            this.emailVerified = response.data.emailVerified
          }

          return response.data
        } else {
          throw new Error(response.data.message)
        }
      } catch (err) {
        this.error =
          err.response?.data?.message || err.message || 'Authentication failed'
        throw this.error
      } finally {
        this.isLoading = false
      }
    },

    async register(userData) {
      this.clearError()
      this.isLoading = true

      try {
        const response = await axios.post('/register', {
          nickname: userData.nickname,
          name: userData.name,
          surname: userData.surname,
          email: userData.email,
          phone: userData.phone,
          phoneE164: userData.phoneE164,
          password: userData.password,
          passConfirm: userData.password_confirmation,
        })

        if (response.data.status === 'OK') {
          this.authCheckedOnce = true
          this.isAuthenticated = true
          this.sessionExpired = false // Reset session expired flag
          localStorage.setItem('auth_session', 'true')

          // Save the Sanctum token if provided (check both common field names)
          const token = response.data.access_token || response.data.token
          if (token) {
            localStorage.setItem('token', token)
          }

          // Check if email is verified
          if (response.data.emailVerified !== undefined) {
            this.emailVerified = response.data.emailVerified
          }

          return response.data
        } else {
          throw new Error(response.data.message)
        }
      } catch (err) {
        this.error = err.response?.data?.message || 'Registration failed'
        throw err
      } finally {
        this.isLoading = false
      }
    },

    async logout() {
      this.clearError()
      this.isLoading = true

      try {
        const { data } = await axios.post('/logout')
        if (data.status !== 'OK')
          throw new Error(data.message || 'Logout failed')
        this.clearAuthState()
      } catch (err) {
        if (err.response?.status === 401) {
          this.clearAuthState()
        } else {
          this.error =
            err.response?.data?.message || err.message || 'Logout failed'
          throw err
        }
      } finally {
        this.isLoading = false
      }
    },
  },
})
