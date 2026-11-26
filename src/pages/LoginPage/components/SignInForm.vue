<script setup>
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/session/auth'
import { useAuthorizedAction } from '@/composables/useAuthorizedAction'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCheckbox from '@/components/base/BaseCheckbox/BaseCheckbox.vue'
import BaseInput from '@/components/base/BaseInput.vue'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const auth = useAuthStore()
const { finishAuthentication } = useAuthorizedAction()

const rememberedEmail = localStorage.getItem('blockhaven-login-email') || ''
const form = reactive({
  email: rememberedEmail,
  password: '',
  rememberMe: Boolean(rememberedEmail),
})
const error = ref('')
const pending = ref(false)

async function handleSignIn() {
  if (pending.value) return
  error.value = ''
  pending.value = true
  const source = router.currentRoute.value
  try {
    await auth.login(form.email, form.password)
    if (form.rememberMe)
      localStorage.setItem('blockhaven-login-email', form.email)
    else localStorage.removeItem('blockhaven-login-email')
    await finishAuthentication(source)
  } catch (reason) {
    error.value =
      typeof reason === 'string'
        ? reason
        : reason?.message || t('An error occurred')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <form class="grid gap-2" :aria-busy="pending" @submit.prevent="handleSignIn">
    <div class="grid gap-4">
      <BaseInput
        v-model="form.email"
        variant="blockhaven"
        type="email"
        name="email"
        autocomplete="email"
        :label="$t('blockhaven_auth_email')"
        placeholder="you@mail.com"
        required
      />
      <BaseInput
        v-model="form.password"
        variant="blockhaven"
        type="password"
        name="password"
        autocomplete="current-password"
        :label="$t('signin_password_label')"
        placeholder="••••••••"
        required
      />
    </div>
    <div class="login-options">
      <BaseCheckbox
        v-model="form.rememberMe"
        variant="blockhaven"
        name="remember"
      >
        {{ $t('signin_remember_me') }}
      </BaseCheckbox>
      <RouterLink
        :to="{
          name: 'ForgotPassword',
          query: { redirect: route.query.redirect },
        }"
        class="auth-link"
      >
        {{ $t('blockhaven_auth_forgot') }}
      </RouterLink>
    </div>
    <p v-if="error" class="text-sm text-error" role="alert">{{ error }}</p>
    <BaseButton
      type="submit"
      variant="blockhaven-accent"
      class="!min-h-[56px] w-full text-[17px]"
      :disabled="pending"
    >
      {{ pending ? $t('signin_signing_in') : $t('blockhaven_auth_login') }}
    </BaseButton>
  </form>
</template>

<style scoped>
.login-options {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 4px 12px;
  font-size: 14px;
  line-height: 1.5;
}

.auth-link {
  display: inline-flex;
  min-height: 40px;
  align-items: center;
  color: var(--bh-accent);
  font-weight: 600;
}

.auth-link:hover {
  text-decoration: underline;
}
</style>
