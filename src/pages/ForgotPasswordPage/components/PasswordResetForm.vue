<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/stores/account/user'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'

const { t } = useI18n()
const user = useUserStore()

const email = ref('')
const error = ref('')
const notice = ref('')
const pending = ref(false)

async function handlePasswordReset() {
  if (pending.value) return
  error.value = ''
  notice.value = ''
  pending.value = true
  try {
    await user.resetPassword(email.value)
    notice.value = t('password_recovery_email_sent')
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
  <form
    class="grid gap-5"
    :aria-busy="pending"
    @submit.prevent="handlePasswordReset"
  >
    <BaseInput
      v-model="email"
      variant="blockhaven"
      type="email"
      name="email"
      autocomplete="email"
      :readonly="pending"
      :label="$t('blockhaven_auth_email')"
      placeholder="you@mail.com"
      required
    />
    <p v-if="error" class="text-sm text-error" role="alert">{{ error }}</p>
    <p v-if="notice" class="text-sm text-[var(--bh-link)]" role="status">
      {{ notice }}
    </p>
    <BaseButton
      type="submit"
      variant="blockhaven-accent"
      class="!min-h-[56px] w-full text-[17px]"
      :disabled="pending"
    >
      {{
        pending ? $t('password_reset_sending') : $t('password_recovery_send')
      }}
    </BaseButton>
  </form>
</template>
