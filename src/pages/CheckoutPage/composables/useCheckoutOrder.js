import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCartStore } from '@/stores/commerce/cart'
import { useCountriesStore } from '@/stores/preferences/countries'
import { useCurrencyStore } from '@/stores/preferences/currency'
import { useSettingsStore } from '@/stores/preferences/settings'
import { useUserStore } from '@/stores/account/user'
import {
  initializeLanguage,
  initializePreferences,
} from '@/composables/initializePreferences'
import { useStaticPages } from '@/composables/useStaticPages'
import { useToast } from '@/composables/useToast'
import { normalizeSavedPhone, phoneErrorKey } from '@/utils/phoneNumber'

const requiredFields = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'country',
  'city',
  'zipCode',
  'address',
]

const profileFields = {
  firstName: 'name',
  lastName: 'surname',
  email: 'email',
  phone: 'phone',
  country: 'country_id',
  city: 'city',
  zipCode: 'zip',
  address: 'address',
}

export function useCheckoutOrder(cartItems, onComplete) {
  const cart = useCartStore()
  const countries = useCountriesStore()
  const currency = useCurrencyStore()
  const settings = useSettingsStore()
  const user = useUserStore()
  const { ensurePages, loading: legalLoading } = useStaticPages()
  const { t } = useI18n()
  const toast = useToast()

  const submitting = ref(false)
  const errors = ref({})
  const editedFields = new Set()
  const form = ref({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: '',
    city: '',
    zipCode: '',
    address: '',
    paymentMethod: 'balance',
    agreeToTerms: false,
  })

  const countryOptions = computed(() =>
    countries.countries.map(country => ({
      value: country.code || country.id,
      label: country.title,
    })),
  )

  const methods = computed(() => {
    const balance = { value: 'balance', label: t('Balance') }
    if (settings.hasManagedPaymentMethods) {
      return [
        balance,
        ...settings.paymentMethods.map(method => ({
          value: method.id,
          label: method.title,
          code: method.code,
          image: method.image_url,
          id: method.id,
        })),
      ]
    }

    return settings.settings
      ? [balance, { value: 'legacy-card', label: 'VISA' }]
      : [balance]
  })

  const paymentMethod = computed(() =>
    methods.value.find(method => method.value === form.value.paymentMethod),
  )
  const isBlik = computed(
    () => String(paymentMethod.value?.code || '').toLowerCase() === 'blik',
  )
  const nickname = computed(() =>
    user.user ? (user.user.nickname?.trim() ?? '') : null,
  )
  const submitDisabled = computed(
    () =>
      submitting.value ||
      !cartItems.value.length ||
      !nickname.value ||
      cart.loading ||
      countries.isLoading ||
      legalLoading.value ||
      !!cart.error ||
      cart.loadedCurrency !== currency.currentCurrencyCode ||
      !settings.isCurrentCurrency,
  )

  watch(methods, () => {
    if (!paymentMethod.value) form.value.paymentMethod = 'balance'
  })

  watch(isBlik, () => {
    form.value.agreeToTerms = false
    delete errors.value.agreeToTerms
  })

  watch(
    () => user.user,
    profile => {
      if (!profile) return
      for (const [field, property] of Object.entries(profileFields)) {
        if (editedFields.has(field)) continue
        form.value[field] =
          field === 'phone'
            ? normalizeSavedPhone(profile.phone)
            : profile[property] || ''
      }
    },
    { immediate: true },
  )

  watch(
    [countryOptions, () => form.value.country],
    ([options, value]) => {
      if (editedFields.has('country')) return
      const country = options.find(
        option => String(option.value) === String(value),
      )
      if (country) form.value.country = country.value
    },
    { immediate: true },
  )

  onMounted(loadDetails)

  function loadDetails() {
    return Promise.allSettled([
      initializePreferences().then(() => settings.ensureSettings()),
      initializeLanguage().then(ensurePages),
      countries.fetchCountries(),
      user.user ? undefined : user.fetchProfile(),
    ])
  }

  function updateField(field, value) {
    editedFields.add(field)
    form.value[field] = value
    if (errors.value[field] || field === 'country') validateField(field)
  }

  function validateField(field) {
    errors.value[field] = ''

    if (field === 'phone') {
      const issue = phoneErrorKey(form.value.phone)
      if (issue) errors.value.phone = t(issue)
    } else if (field === 'agreeToTerms' && !form.value.agreeToTerms) {
      errors.value[field] = t('You must agree to the terms')
    } else if (
      requiredFields.includes(field) &&
      !String(form.value[field] || '').trim()
    ) {
      errors.value[field] = t('This field is required')
    } else if (
      field === 'email' &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)
    ) {
      errors.value.email = t('Please enter a valid email address')
    }
  }

  async function submit() {
    if (submitDisabled.value) return
    for (const field of [...requiredFields, 'agreeToTerms'])
      validateField(field)
    if (Object.values(errors.value).some(Boolean)) {
      toast.error(t('Please fill in all required fields correctly.'))
      return
    }

    const method = paymentMethod.value
    if (!method) {
      toast.error(t('checkout_topup_no_payment_methods'))
      return
    }

    submitting.value = true
    try {
      const details = form.value
      const result = await cart.submitOrder({
        name: details.firstName,
        surname: details.lastName,
        email: details.email,
        phone: details.phone.trim(),
        country: details.country,
        city: details.city,
        address: details.address,
        postCode: details.zipCode,
        nickname: nickname.value,
        paymentType: method.value === 'balance' ? 'balance' : 'card',
        ...(method.id ? { payment_method_id: method.id } : {}),
        currency: currency.currentCurrency?.code || 'EUR',
      })

      if (result.success) onComplete(result)
      else toast.error(result.message || t('order_processing_failed'))
    } finally {
      submitting.value = false
    }
  }

  return {
    form,
    errors,
    countryOptions,
    methods,
    isBlik,
    nickname,
    submitDisabled,
    loadDetails,
    updateField,
    validateField,
    submit,
  }
}
