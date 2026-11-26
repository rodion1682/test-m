import { reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAuthorizedAction } from '@/composables/useAuthorizedAction'
import { useAuthStore } from '@/stores/session/auth'
import { phoneErrorKey } from '@/utils/phoneNumber'

const backendFields = {
  name: 'firstName',
  surname: 'lastName',
  passConfirm: 'confirmPassword',
  password_confirmation: 'confirmPassword',
}

export function useRegistration() {
  const { t } = useI18n()
  const router = useRouter()
  const auth = useAuthStore()
  const { finishAuthentication } = useAuthorizedAction()

  const form = reactive({
    nickname: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const errors = ref({})
  const error = ref('')
  const pending = ref(false)

  watch(
    () => form.phone,
    () => {
      if (errors.value.phone) validatePhone()
    },
  )

  function validatePhone() {
    const issue = phoneErrorKey(form.phone)
    errors.value.phone = issue ? t(issue) : ''
  }

  async function handleSubmit() {
    if (pending.value) return
    errors.value = {}
    error.value = ''
    const nickname = form.nickname.trim()
    if (!nickname) {
      errors.value.nickname = t('signup_nickname_required')
    } else if (!/^[A-Za-z0-9_]{3,16}$/.test(nickname)) {
      errors.value.nickname = t('signup_nickname_invalid')
    }
    const phoneIssue = phoneErrorKey(form.phone)
    if (phoneIssue) errors.value.phone = t(phoneIssue)
    if (form.password !== form.confirmPassword) {
      errors.value.confirmPassword = t('Passwords do not match')
    }
    if (Object.keys(errors.value).length) {
      error.value = t('signup_fill_all_fields')
      return
    }

    pending.value = true
    const source = router.currentRoute.value
    try {
      await auth.register({
        nickname,
        name: form.firstName,
        surname: form.lastName,
        email: form.email.trim(),
        phone: form.phone.trim(),
        phoneE164: form.phone.trim(),
        password: form.password,
        password_confirmation: form.confirmPassword,
      })
      await finishAuthentication(source)
    } catch (reason) {
      const response = reason?.response?.data
      errors.value = Object.fromEntries(
        Object.entries(response?.errors || {}).map(([field, messages]) => [
          backendFields[field] || field,
          Array.isArray(messages) ? messages[0] : messages,
        ]),
      )
      error.value =
        response?.message || reason?.message || t('Registration failed')
    } finally {
      pending.value = false
    }
  }

  return { form, errors, error, pending, validatePhone, handleSubmit }
}
