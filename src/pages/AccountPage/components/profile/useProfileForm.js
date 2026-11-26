import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCountriesStore } from '@/stores/preferences/countries'
import { useUserStore } from '@/stores/account/user'
import { useToast } from '@/composables/useToast'
import { normalizeSavedPhone, phoneErrorKey } from '@/utils/phoneNumber'

const sections = {
  personal: ['name', 'surname', 'email', 'phone'],
  billing: ['country', 'city', 'zip', 'address'],
}
const fields = [...sections.personal, ...sections.billing]

function profileFields(saved = {}) {
  const values = Object.fromEntries(
    fields.map(field => [field, saved[field] ?? '']),
  )
  values.phone = normalizeSavedPhone(saved.phone)
  values.country = saved.country?.id ?? saved.country_id ?? saved.country ?? ''
  return values
}

export function useProfileForm() {
  const { t } = useI18n()
  const countries = useCountriesStore()
  const user = useUserStore()
  const toast = useToast()
  const profile = reactive(profileFields())
  const phoneError = ref('')
  const pending = ref(false)
  const nickname = computed(() =>
    user.user ? (user.user.nickname ?? '') : null,
  )
  const profileReady = computed(() => Boolean(user.user))
  const profileError = computed(() => !profileReady.value && user.error)
  const profileLoading = computed(
    () => !profileReady.value && !profileError.value,
  )
  const countryOptions = computed(() => [
    { value: '', label: t('Country') },
    ...countries.countries.map(country => ({
      value: country.id,
      label: country.title,
    })),
  ])
  const selectedCountry = computed({
    get: () =>
      countryOptions.value.find(
        option => String(option.value) === String(profile.country),
      )?.value ?? '',
    set: value => {
      profile.country = value
    },
  })

  watch(
    () => user.user,
    (saved, previous) => {
      const values = profileFields(saved ?? undefined)
      const before = profileFields(previous ?? undefined)
      for (const field of fields) {
        if (saved && previous && profile[field] !== before[field]) continue
        profile[field] = values[field]
        if (field === 'phone') phoneError.value = ''
      }
    },
    { immediate: true },
  )

  watch(
    () => profile.phone,
    () => {
      if (phoneError.value) validatePhone()
    },
  )

  onMounted(() => void countries.fetchCountries())

  function validatePhone() {
    const issue = phoneErrorKey(profile.phone)
    phoneError.value = issue ? t(issue) : ''
    return !issue
  }

  function retryProfile() {
    void user.fetchProfile().catch(() => {})
  }

  async function saveProfile(section, message) {
    if (pending.value || !profileReady.value) return
    const payload = profileFields(user.user)
    const draft = { ...profile }
    for (const field of sections[section]) payload[field] = draft[field]
    if (section === 'personal') {
      if (!validatePhone()) return
      payload.phone = draft.phone.trim()
    } else {
      payload.phone = user.user.phone ?? ''
    }

    pending.value = true
    try {
      await user.updateProfile(payload)
      if (!user.user) return
      const saved = profileFields(user.user)
      for (const field of sections[section]) {
        if (profile[field] !== draft[field]) continue
        profile[field] = saved[field]
        if (field === 'phone') phoneError.value = ''
      }
      toast.success(message)
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          t('Failed to update profile'),
      )
    } finally {
      pending.value = false
    }
  }

  return {
    profile,
    nickname,
    phoneError,
    validatePhone,
    pending,
    profileReady,
    profileError,
    profileLoading,
    retryProfile,
    countryOptions,
    selectedCountry,
    saveProfile,
  }
}
