import { defineStore } from 'pinia'
import axios from '@/plugins/axios'
import { ref, computed } from 'vue'
import { useAuthStore } from '../session/auth'

export const useUserStore = defineStore('user', () => {
  // State
  const user = ref(null)
  const isLoading = ref(false)
  const error = ref(null)
  let activeProfileRead = null

  // Getters
  const fullName = computed(() => {
    if (!user.value) return ''
    return `${user.value.name || ''} ${user.value.surname || ''}`.trim()
  })
  const firstName = computed(() => user.value?.name || '')
  const lastName = computed(() => user.value?.surname || '')
  const userEmail = computed(() => user.value?.email)
  const userPhone = computed(() => user.value?.phone)
  const userBalance = computed(() => user.value?.balance_points)
  const userAvatarUrl = computed(() => user.value?.avatarUrl)
  const userCountry = computed(() => user.value?.country?.name || '')
  const userCity = computed(() => user.value?.city || '')
  const userAddress = computed(() => user.value?.address || '')
  const userPostCode = computed(() => user.value?.zip || '')

  // Actions
  const clearError = () => {
    error.value = null
  }

  const fetchProfile = async ({ refresh = false } = {}) => {
    const authStore = useAuthStore()
    if (!authStore.isAuthenticated) {
      $reset()
      return
    }

    if (activeProfileRead && !refresh) return activeProfileRead.promise

    const request = { promise: null }
    activeProfileRead = request
    clearError()
    isLoading.value = true
    request.promise = readProfile(request, authStore)
    return request.promise
  }

  async function readProfile(request, authStore) {
    try {
      const response = await axios.get('/user/profile')
      if (activeProfileRead !== request) return
      user.value = response.data
    } catch (err) {
      if (activeProfileRead !== request) return
      // If we get a 401, the session is invalid - clear auth state
      if (err.response?.status === 401) {
        authStore.clearAuthState()
        user.value = null
        return // Don't throw error for 401, just clear state
      }

      error.value = err.response?.data?.message || 'Failed to fetch profile'
      throw error.value
    } finally {
      if (activeProfileRead === request) {
        activeProfileRead = null
        isLoading.value = false
      }
    }
  }

  const updateProfile = async profileData => {
    const authStore = useAuthStore()
    if (!authStore.isAuthenticated) {
      return
    }

    clearError()
    isLoading.value = true

    try {
      const updates = { ...profileData }
      delete updates.nickname
      const response = await axios.put('/user/profile', updates)
      if (response.data.status !== 'OK') {
        throw new Error(response.data.message || 'Failed to update profile')
      }
      await fetchProfile({ refresh: true })
      return response.data
    } catch (err) {
      error.value =
        err.response?.data?.message || err.message || 'Failed to update profile'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const updatePassword = async passwordData => {
    const authStore = useAuthStore()
    if (!authStore.isAuthenticated) {
      return
    }

    clearError()
    isLoading.value = true
    try {
      const response = await axios.post('/user/change-password', passwordData)
      if (response.data?.status && response.data.status !== 'OK') {
        throw new Error(response.data.message || 'Failed to update password')
      }
    } catch (err) {
      error.value =
        err.response?.data?.message ||
        err.message ||
        'Failed to update password'
      throw error.value
    } finally {
      isLoading.value = false
    }
  }

  const resetPassword = async email => {
    clearError()
    isLoading.value = true
    try {
      const response = await axios.post('/user/reset-password', {
        email,
      })
      if (response.data.status !== 'OK') {
        throw new Error(response.data.message || 'Failed to send reset email')
      }
    } catch (err) {
      error.value =
        err.response?.data?.message || err.message || 'Failed to reset password'
      throw error.value
    } finally {
      isLoading.value = false
    }
  }

  const $reset = () => {
    activeProfileRead = null
    user.value = null
    error.value = null
    isLoading.value = false
  }

  return {
    // State
    user,
    isLoading,
    error,

    // Getters
    fullName,
    firstName,
    lastName,
    userEmail,
    userPhone,
    userBalance,
    userAvatarUrl,
    userCountry,
    userCity,
    userAddress,
    userPostCode,

    // Actions
    fetchProfile,
    updateProfile,
    updatePassword,
    resetPassword,
    clearError,
    $reset,
  }
})
