import { defineStore } from 'pinia'
import axios from '@/plugins/axios'
import { useCurrencyStore } from './currency'
import { useLanguageStore } from './language'
import { loadScriptsFromString } from '@/utils/load_scripts'

const settingsRequests = new WeakMap()

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    settings: null,
    loading: false,
    error: null,
    currencyCode: null,
    languageId: undefined,
  }),

  getters: {
    requisites: state => state.settings?.requisites,
    supportEmail: state => state.settings?.support_email,
    copyright: state => state.settings?.copyright,
    companyName: state => state.settings?.company_name,
    companyRegNumber: state => state.settings?.company_reg_number,
    companyAddress: state => state.settings?.company_address,
    isRegistrationEnabled: state => state.settings?.is_reg_enabled ?? false,
    minTopUpAmount: state => state.settings?.min_top_up_amount ?? 0,
    maxTopUpAmount: state => state.settings?.max_top_up_amount ?? Infinity,
    vatPercent: state => state.settings?.vat_percent ?? 0,
    hasManagedPaymentMethods: state =>
      Array.isArray(state.settings?.payment_methods),
    paymentMethods: state => state.settings?.payment_methods ?? [],
    // All enabled methods with an `available` flag for the selected currency.
    // Falls back to the filtered list for backends without `all_payment_methods`.
    allPaymentMethods: state =>
      state.settings?.all_payment_methods ??
      (state.settings?.payment_methods ?? []).map(method => ({
        ...method,
        available: true,
      })),
    hasManagedFooterImages: state =>
      Array.isArray(state.settings?.footer_images),
    footerImages: state => state.settings?.footer_images ?? [],
    welcomeBonusTokens: state => state.settings?.welcome_bonus_tokens ?? 0,
    pointsConversionRate: state => state.settings?.points_conversion_rate ?? 1,
    pointsPerEuro: state => state.settings?.points_conversion_rate_raw ?? 1,
    isCurrentCurrency: state =>
      !state.loading &&
      !state.error &&
      state.currencyCode === useCurrencyStore().currentCurrencyCode,

    // Service pricing getters
    imageGenerationPrice: state => state.settings?.image_generation_price ?? 1,
    backgroundRemovalPrice: state =>
      state.settings?.background_removal_price ?? 1,
    upscalePrice: state => state.settings?.upscale_price ?? 1,

    imageGenerationSizes: state => {
      const sizes = state.settings?.image_generation_sizes || [
        '1024x1024',
        '1536x1024',
        '1024x1536',
      ]
      return sizes.map(size => ({
        label: size,
        value: size,
      }))
    },

    upscaleOptions: state => {
      const factors = state.settings?.upscale_factors || [2, 4]
      return factors.map(factor => ({
        label: `${factor}x`,
        value: factor,
      }))
    },
  },

  actions: {
    ensureSettings() {
      if (
        this.isCurrentCurrency &&
        this.languageId === useLanguageStore().currentLanguageId
      )
        return
      return this.fetchSettings()
    },

    fetchSettings() {
      const currencyCode = useCurrencyStore().currentCurrencyCode
      const languageId = useLanguageStore().currentLanguageId
      const pending = settingsRequests.get(this)
      if (
        pending?.currencyCode === currencyCode &&
        pending.languageId === languageId
      )
        return pending.promise

      this.loading = true
      this.error = null
      const request = { currencyCode, languageId }
      request.promise = axios
        .get('/settings', {
          params: { currency: currencyCode, lang_id: languageId },
        })
        .then(({ data }) => {
          if (settingsRequests.get(this) !== request) return
          if (data.status !== 'OK' || !data.payload)
            throw new Error('Invalid settings response')

          const previousGoogleTag = this.settings?.google_tag
          this.settings = data.payload
          this.currencyCode = currencyCode
          this.languageId = languageId
          if (
            this.settings.google_tag &&
            this.settings.google_tag !== previousGoogleTag
          )
            loadScriptsFromString(this.settings.google_tag)
        })
        .catch(error => {
          if (settingsRequests.get(this) !== request) return
          this.error = 'Failed to fetch settings'
          console.error('Error fetching settings:', error)
        })
        .finally(() => {
          if (settingsRequests.get(this) !== request) return
          settingsRequests.delete(this)
          this.loading = false
        })

      settingsRequests.set(this, request)
      return request.promise
    },
  },
})
