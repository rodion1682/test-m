<script setup>
import { onMounted } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import PaymentStatusPanel from '@/components/payment/PaymentStatusPanel.vue'
import { CheckIcon } from '@/components/icons'
import { useUserStore } from '@/stores/account/user'
import { useTransactionStore } from '@/stores/account/transaction'
import { useOrderStore } from '@/stores/commerce/order'
import { useAuthStore } from '@/stores/session/auth'
import { useSettingsStore } from '@/stores/preferences/settings'

const user = useUserStore()
const auth = useAuthStore()
const settings = useSettingsStore()

onMounted(async () => {
  if (!auth.isAuthenticated) return
  useOrderStore().resetHistory()
  useTransactionStore().resetHistory()

  try {
    await user.fetchProfile({ refresh: true })
  } catch (error) {
    console.error('Failed to refresh user profile:', error)
  }
})
</script>

<template>
  <PaymentStatusPanel
    :title="$t('success_payment_title')"
    :icon="CheckIcon"
    tone="success"
  >
    <p v-if="settings.supportEmail">
      {{ $t('success_payment_support_message') }}
      <a :href="`mailto:${settings.supportEmail}`">{{
        settings.supportEmail
      }}</a>
    </p>
    <template #actions>
      <BaseButton
        as="RouterLink"
        variant="blockhaven-accent"
        :to="{ name: 'account' }"
      >
        {{ $t('success_payment_go_to_account') }}
      </BaseButton>
      <BaseButton
        as="RouterLink"
        variant="blockhaven"
        :to="{ name: 'HomePage' }"
      >
        {{ $t('success_payment_back_to_home') }}
      </BaseButton>
    </template>
  </PaymentStatusPanel>
</template>
