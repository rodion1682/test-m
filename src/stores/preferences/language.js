import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axiosInstance from '@/plugins/axios'
import i18n from '@/plugins/i18n'

export const useLanguageStore = defineStore('language', () => {
  const languages = ref([])
  const currentLanguageId = ref(null)
  const isLoading = ref(false)
  const error = ref(null)
  let translationRequest = 0

  // Getters
  const currentLanguage = computed(() =>
    languages.value.find(
      lang => lang.id.toString() === currentLanguageId.value?.toString(),
    ),
  )

  const currentLanguageCode = computed(
    () => currentLanguage.value?.code || 'en',
  )
  const currentLanguageName = computed(() => currentLanguage.value?.title || '')

  const getDefaultLanguage = () => {
    // First try to get the stored language
    const storedLangId = localStorage.getItem('languageId')
    if (
      storedLangId &&
      languages.value.some(lang => lang.id.toString() === storedLangId)
    ) {
      return storedLangId
    }

    // Then try to get the default language from the API
    const defaultLang = languages.value.find(lang => lang.default === 1)
    if (defaultLang) {
      return defaultLang.id.toString()
    }

    // Fallback to the first available language
    return languages.value[0]?.id.toString()
  }

  const loadTranslations = async langId => {
    if (!langId) return

    const request = ++translationRequest
    const langCode = currentLanguageCode.value
    try {
      const selectLocale = async () => {
        if (langCode === 'cz' && !i18n.global.availableLocales.includes('cz')) {
          const { default: messages } = await import('@/locales/cz.json')
          if (request !== translationRequest) return
          i18n.global.setLocaleMessage('cz', messages)
        }
        if (request !== translationRequest) return
        i18n.global.locale = langCode
        document.documentElement.lang = langCode === 'cz' ? 'cs' : langCode
      }
      const [{ data }] = await Promise.all([
        axiosInstance.get('localizations', { params: { lang_id: langId } }),
        selectLocale(),
      ])
      if (data && request === translationRequest) {
        const existingTranslations = i18n.global.getLocaleMessage(langCode)
        i18n.global.setLocaleMessage(langCode, {
          ...existingTranslations,
          ...data,
        })
      }
    } catch (err) {
      console.error('Translation load error:', err.message)
    }
  }

  const changeLanguage = async (
    langId,
    { waitForTranslations = true } = {},
  ) => {
    if (!langId || langId.toString() === currentLanguageId.value) return

    currentLanguageId.value = langId.toString()
    localStorage.setItem('languageId', langId.toString())

    const translations = loadTranslations(langId)
    if (waitForTranslations) await translations
  }

  const fetchLanguages = async options => {
    isLoading.value = true
    try {
      const { data } = await axiosInstance.get('languages')

      if (data.status === 'OK' && Array.isArray(data.payload)) {
        languages.value = data.payload

        // Set the appropriate language after fetching
        const defaultLangId = getDefaultLanguage()
        await changeLanguage(defaultLangId, options)
      }
    } catch (err) {
      console.error('Language fetch error:', err)
      error.value = 'Failed to load languages'
    } finally {
      isLoading.value = false
    }
  }

  const initializeLanguages = async options => {
    if (languages.value.length === 0) {
      await fetchLanguages(options)
    } else if (!currentLanguageId.value) {
      // If languages are loaded but no current language is set
      const defaultLangId = getDefaultLanguage()
      await changeLanguage(defaultLangId, options)
    }
  }

  return {
    languages,
    currentLanguageId,
    isLoading,
    error,
    currentLanguage,
    currentLanguageCode,
    currentLanguageName,
    changeLanguage,
    fetchLanguages,
    initializeLanguages,
  }
})
