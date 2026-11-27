<script setup>
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/stores/account/user'
import { useToast } from '@/composables/useToast'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'

const { t } = useI18n()
const user = useUserStore()
const toast = useToast()
const password = reactive({ current: '', next: '', repeat: '' })
const pending = ref(false)
const error = ref('')

async function savePassword() {
  if (pending.value) return
  if (password.next !== password.repeat) {
    error.value = t('New passwords do not match')
    return
  }

  error.value = ''
  pending.value = true
  try {
    await user.updatePassword({
      cur_password: password.current,
      new_password: password.next,
      repeat_password: password.repeat,
    })
    Object.assign(password, { current: '', next: '', repeat: '' })
    toast.success(t('Password changed successfully'))
  } catch (reason) {
    error.value =
      typeof reason === 'string'
        ? reason
        : reason?.response?.data?.message ||
          reason?.message ||
          t('Failed to update password')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <form class="account-form" @submit.prevent="savePassword">
    <div class="account-panel">
      <h2>{{ $t('Change password') }}</h2>
      <div class="account-fields">
        <BaseInput
          v-model="password.current"
          variant="blockhaven"
          type="password"
          autocomplete="current-password"
          :label="$t('Current Password')"
          required
        />
        <BaseInput
          v-model="password.next"
          variant="blockhaven"
          type="password"
          autocomplete="new-password"
          minlength="5"
          :label="$t('New Password')"
          required
        />
        <BaseInput
          v-model="password.repeat"
          variant="blockhaven"
          type="password"
          autocomplete="new-password"
          minlength="5"
          :label="$t('Confirm New Password')"
          required
        />
      </div>
      <p v-if="error" class="mt-2 text-sm text-error" role="alert">
        {{ error }}
      </p>
    </div>
    <BaseButton
      type="submit"
      variant="blockhaven-accent"
      class="account-form-submit"
      :disabled="pending"
    >
      {{ $t('Change') }}
    </BaseButton>
  </form>
</template>
