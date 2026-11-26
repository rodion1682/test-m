import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axiosInstance from '@/plugins/axios'
import { useSettingsStore } from './settings'

// Helper function to get decimal places for currencies that don't follow standard rules
const getDecimalPlaces = currencyCode => {
  // Currencies with 0 decimal places (ISO 4217)
  const zeroDecimalCurrencies = [
    'JPY',
    'KRW',
    'VND',
    'CLP',
    'ISK',
    'PYG',
    'UGX',
    'VUV',
    'XAF',
    'XOF',
    'XPF',
  ]

  // Currencies with 3 decimal places
  const threeDecimalCurrencies = [
    'BHD',
    'IQD',
    'JOD',
    'KWD',
    'LYD',
    'OMR',
    'TND',
  ]

  if (zeroDecimalCurrencies.includes(currencyCode.toUpperCase())) {
    return 0
  } else if (threeDecimalCurrencies.includes(currencyCode.toUpperCase())) {
    return 3
  } else {
    return 2 // Default for most currencies
  }
}

const FALLBACK_CURRENCY_CODE =
  import.meta.env.VITE_FALLBACK_CURRENCY_CODE || 'EUR'

const FALLBACK_CURRENCY = {
  code: FALLBACK_CURRENCY_CODE,
  value: Number(import.meta.env.VITE_FALLBACK_CURRENCY_VALUE) || 1,
  symbol: import.meta.env.VITE_FALLBACK_CURRENCY_SYMBOL || '€',
  default: 0,
  decimal_places: getDecimalPlaces(FALLBACK_CURRENCY_CODE),
}

const currencySymbol = code => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      currencyDisplay: 'narrowSymbol',
    })
      .formatToParts(0)
      .find(part => part.type === 'currency').value
  } catch {
    return code
  }
}

const roundAmount = (value, decimals) => {
  const factor = 10 ** decimals
  return (
    Math.round(
      (value + Number.EPSILON * Math.max(1, Math.abs(value))) * factor,
    ) / factor
  )
}

export const useCurrencyStore = defineStore('currency', () => {
  const currencies = ref([])
  const currentCurrencyCode = ref(
    localStorage.getItem('currencyCode') || FALLBACK_CURRENCY.code,
  )
  const currentCurrencySymbol = ref(
    localStorage.getItem('currencySymbol') || FALLBACK_CURRENCY.symbol,
  )
  const isLoading = ref(false)
  const error = ref(null)

  // Getters
  const currentCurrency = computed(
    () =>
      currencies.value.find(curr => curr.code === currentCurrencyCode.value) ||
      FALLBACK_CURRENCY,
  )

  const currencyOptions = computed(() =>
    currencies.value.map(curr => ({
      label: `${curr.code}`,
      value: curr.code,
    })),
  )

  const getDefaultCurrencyCode = () => {
    const storedCurrencyCode = localStorage.getItem('currencyCode')
    if (
      storedCurrencyCode &&
      currencies.value.some(curr => curr.code === storedCurrencyCode)
    ) {
      return storedCurrencyCode
    }

    const defaultCurr = currencies.value.find(curr => curr.default === 1)
    if (defaultCurr) {
      return defaultCurr.code
    }

    return currencies.value[0]?.code || FALLBACK_CURRENCY.code
  }

  const changeCurrency = async code => {
    if (!code) return

    try {
      const isValidCurrency = currencies.value.some(curr => curr.code === code)
      if (!isValidCurrency) {
        throw new Error('Invalid currency code')
      }

      // Update both the currency code and symbol in local storage
      currentCurrencyCode.value = code
      currentCurrencySymbol.value = currencySymbol(code)
      localStorage.setItem('currencyCode', code)
      localStorage.setItem('currencySymbol', currentCurrencySymbol.value)
    } catch (err) {
      console.error('Currency change error:', err.message)
      const fallbackCode = getDefaultCurrencyCode()
      currentCurrencyCode.value = fallbackCode
      currentCurrencySymbol.value = currencySymbol(fallbackCode)
      localStorage.setItem('currencyCode', fallbackCode)
      localStorage.setItem('currencySymbol', currentCurrencySymbol.value)
    }
  }

  const fetchCurrencies = async () => {
    if (isLoading.value === true) {
      return
    }

    isLoading.value = true
    try {
      const { data } = await axiosInstance.get('currencies')

      if (data.status === 'OK' && Array.isArray(data.payload)) {
        currencies.value = data.payload.map(c => ({
          ...c,
          decimal_places: getDecimalPlaces(c.code),
        }))

        const defaultCurrencyCode = getDefaultCurrencyCode()
        await changeCurrency(defaultCurrencyCode)
      }
    } catch (err) {
      console.error('Currency fetch error:', err)
      error.value = 'Failed to load currencies'

      currencies.value = [FALLBACK_CURRENCY]
      await changeCurrency(FALLBACK_CURRENCY.code)
    } finally {
      isLoading.value = false
    }
  }

  const initializeCurrencies = async () => {
    if (currencies.value.length === 0) {
      await fetchCurrencies()
    } else if (!currentCurrencyCode.value) {
      const defaultCurrencyCode = getDefaultCurrencyCode()
      await changeCurrency(defaultCurrencyCode)
    }
  }

  const formatPrice = (
    amount,
    currencyCode = currentCurrencyCode.value,
    options,
  ) => {
    try {
      // Use Intl.NumberFormat with automatic decimal places based on currency
      const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
        currencyDisplay: 'narrowSymbol',
        ...options,
      })
      return formatter.format(amount)
    } catch (err) {
      console.error('Price format error:', err)
      // Fallback: determine decimal places based on currency
      const decimalPlaces = getDecimalPlaces(currencyCode)
      return `${currencyCode} ${Number(amount).toFixed(decimalPlaces)}`
    }
  }

  // Get precise exchange rate for calculations (full precision)
  const getPreciseExchangeRate = () => {
    return currentCurrency.value.value / useSettingsStore().pointsPerEuro
  }

  // Format exchange rate for display (e.g., "162.5800 JPY")
  const formatExchangeRate = () => {
    const rate = currentCurrency.value?.value || 1
    const currencyCode = currentCurrencyCode.value

    const decimals = 4
    const displayRate = rate.toFixed(decimals)

    return `${displayRate} ${currencyCode}`
  }

  // Preview the existing checkout contract. The backend validates fiatAmount
  // and calculates the credited points again before creating the payment.
  const previewTopUp = coins => {
    const requestedPoints = roundAmount(Number(coins), 2)
    const base = roundAmount(
      requestedPoints / useSettingsStore().pointsPerEuro,
      2,
    )
    return {
      requestedPoints,
      points: roundAmount(base * useSettingsStore().pointsPerEuro, 2),
      fiat: roundAmount(
        base * currentCurrency.value.value,
        currentCurrency.value.decimal_places,
      ),
    }
  }

  const convertCoinsToFiat = coins => previewTopUp(coins).fiat

  const topUpDecimals = computed(() =>
    Math.min(
      2,
      currentCurrency.value.decimal_places ??
        getDecimalPlaces(currentCurrencyCode.value),
    ),
  )
  const topUpStep = computed(() => 10 ** -topUpDecimals.value)
  const supportsTopUpPrecision = amount =>
    Number.isFinite(amount) &&
    Math.abs(amount - roundAmount(amount, topUpDecimals.value)) <= 0.00000001

  const previewFiatTopUp = amount => {
    const fiat = Number(amount) || 0
    const base = roundAmount(fiat / currentCurrency.value.value, 2)
    return {
      fiat,
      points: roundAmount(base * useSettingsStore().pointsPerEuro, 2),
    }
  }

  // Convert fiat currency to coins using precise rate
  const convertFiatToCoins = fiatAmount => {
    const preciseRate = getPreciseExchangeRate()
    return fiatAmount / preciseRate
  }

  return {
    currencies,
    currentCurrencyCode,
    currentCurrencySymbol,
    currentCurrency,
    currencyOptions,
    isLoading,
    error,
    changeCurrency,
    fetchCurrencies,
    initializeCurrencies,
    formatPrice,
    getPreciseExchangeRate,
    formatExchangeRate,
    convertCoinsToFiat,
    convertFiatToCoins,
    previewTopUp,
    previewFiatTopUp,
    topUpStep,
    supportsTopUpPrecision,
  }
})
