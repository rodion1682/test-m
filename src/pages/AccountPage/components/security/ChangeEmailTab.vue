<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/stores/account/user'
import { useToast } from '@/composables/useToast'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'

const { t } = useI18n()
const user = useUserStore()
const toast = useToast()
const email = ref('')
const error = ref('')
const pending = ref(false)

async function handleSubmit() {
  if (pending.value || !user.user) return
  error.value = ''
  pending.value = true
  try {
    await user.updateProfile({
      name: user.user.name || user.user.first_name || '',
      surname: user.user.surname || user.user.last_name || '',
      phone: user.user.phone || '',
      email: email.value,
    })
    email.value = ''
    toast.success(t('change_email_tab_success_message'))
  } catch (reason) {
    error.value =
      reason?.response?.data?.message ||
      reason?.message ||
      t('change_email_tab_unexpected_error')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <form class="account-form" @submit.prevent="handleSubmit">
    <div class="account-panel">
      <h2>{{ $t('Change email') }}</h2>
      <div class="account-fields">
        <BaseInput
          :model-value="user.userEmail || ''"
          variant="blockhaven"
          type="email"
          :label="$t('Current email')"
          readonly
        />
        <BaseInput
          v-model="email"
          variant="blockhaven"
          type="email"
          autocomplete="email"
          :label="$t('New email')"
          :error="error"
          required
        />
      </div>
    </div>
    <BaseButton
      type="submit"
      variant="blockhaven-accent"
      class="account-form-submit"
      :disabled="pending || !user.user"
    >
      {{ pending ? $t('Changing...') : $t('Change') }}
    </BaseButton>
  </form>
</template>
