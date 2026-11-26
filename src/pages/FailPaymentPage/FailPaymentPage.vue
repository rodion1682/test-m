<script setup>
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import BaseButton from '@/components/base/BaseButton.vue'
import PaymentStatusPanel from '@/components/payment/PaymentStatusPanel.vue'
import { DialogCloseIcon } from '@/components/icons'
import { useToast } from '@/composables/useToast'

const { t } = useI18n()
const toast = useToast()

onMounted(() => toast.error(t('fail_payment_toast')))
</script>

<template>
  <PaymentStatusPanel
    :title="$t('fail_payment_title')"
    :icon="DialogCloseIcon"
    tone="error"
  >
    <p>{{ $t('fail_payment_message') }}</p>
    <template #actions>
      <BaseButton
        as="RouterLink"
        variant="blockhaven-accent"
        :to="{ name: 'CheckoutPage' }"
      >
        {{ $t('fail_payment_try_again') }}
      </BaseButton>
      <BaseButton
        as="RouterLink"
        variant="blockhaven"
        :to="{ name: 'HomePage' }"
      >
        {{ $t('fail_payment_back_to_home') }}
      </BaseButton>
    </template>
  </PaymentStatusPanel>
</template>
