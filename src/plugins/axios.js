// plugins/axios.js
import { useAuthStore } from '@/stores/session/auth'
import { useCurrencyStore } from '@/stores/preferences/currency'
import { useLanguageStore } from '@/stores/preferences/language'
import axios from 'axios'
import router from '@/router'
import { toast } from './toast'
import i18n from '@/plugins/i18n'

// Request without currency/language parameters
// await axiosInstance.get('some-endpoint', { noParams: true })

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API,
  timeout: 6000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
axiosInstance.interceptors.request.use(
  config => {
    // Auth token
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }

    // Add currency and language parameters
    if (!config.noParams) {
      const currencyStore = useCurrencyStore()
      const languageStore = useLanguageStore()

      if (config.method === 'get') {
        config.params = {
          currency: currencyStore.currentCurrencyCode,
          lang_id: languageStore.currentLanguageId,
          ...config.params,
        }
      } else if (['post', 'put', 'patch'].includes(config.method)) {
        // Handle FormData separately to preserve file uploads
        if (config.data instanceof FormData) {
          if (config.headers?.['Content-Type']) {
            delete config.headers['Content-Type']
          }
          if (config.headers?.common?.['Content-Type']) {
            delete config.headers.common['Content-Type']
          }
          config.data.append('currency', currencyStore.currentCurrencyCode)
          config.data.append('lang_id', languageStore.currentLanguageId)
        } else {
          config.data = {
            currency: currencyStore.currentCurrencyCode,
            lang_id: languageStore.currentLanguageId,
            ...config.data,
          }
        }
      }
    }

    return config
  },
  error => Promise.reject(error),
)

// Response interceptor
axiosInstance.interceptors.response.use(
  response => response,
  async error => {
    const t = i18n.global.t
    if (error.config?.paymentRequest) {
      const status = error.response?.status
      const data = error.response?.data
      const unknown = !error.response || data?.code === 'payment.status_unknown'
      error.userMessage = unknown
        ? t('checkout_payment_status_unknown')
        : !status || status >= 500
          ? t('checkout_topup_payment_failed')
          : data?.message || t('checkout_topup_payment_failed')
    }
    // Handle network errors
    if (!error.response) {
      // Don't show error toast for aborted requests
      if (error.name === 'AbortError' || error.code === 'ERR_CANCELED') {
        return Promise.reject(error)
      }

      // Network error (no response from server)
      console.error('Network error:', error.message)
      if (!error.config?.paymentRequest) {
        toast.error(t('toast_network_error'), { autoClose: 3000 })
      }
      return Promise.reject(error)
    }

    // Handle HTTP errors
    const { status, data } = error.response

    if (status === 401 && error.config?.url !== '/logout') {
      const authStore = useAuthStore()

      if (authStore.isAuthenticated && !authStore.sessionExpired) {
        // Check flag to avoid multiple notifications
        authStore.sessionExpired = true // Set session expired flag
        authStore.clearAuthState()

        if (router.currentRoute.value.meta.requiresAuth) {
          toast.error(t('toast_session_expired'), {
            autoClose: 3000,
          })

          router.push({
            name: 'Login',
            query: {
              redirect: router.currentRoute.value.fullPath,
            },
          })
        }
      }
    } else if (status === 403) {
      if (data?.message === 'Your email address is not verified.') {
        // Redirect to email verification page
        router.push({
          name: 'EmailVerificationPage',
          query: { redirect: router.currentRoute.value.fullPath },
        })
      } else {
        toast.error(data?.message || t('toast_access_forbidden'), {
          autoClose: 3000,
        })
      }
    } else if (status === 422) {
      // Validation errors - let the component handle these
      console.log('Validation errors:', data)
    } else if (status >= 500) {
      // Server errors
      if (!error.config?.paymentRequest) {
        toast.error(t('toast_server_error'), { autoClose: 3000 })
      }
    } else if (status === 429) {
      // Rate limiting
      toast.error(t('toast_too_many_requests'), {
        autoClose: 3000,
      })
    }

    return Promise.reject(error)
  },
)

export default axiosInstance
