<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseButton from '@/components/base/BaseButton.vue'
import PaymentStatusPanel from '@/components/payment/PaymentStatusPanel.vue'
import { TimeIcon } from '@/components/icons'
import { useSettingsStore } from '@/stores/preferences/settings'
import { useTopUpStore } from '@/stores/commerce/topup'

const router = useRouter()
const route = useRoute()
const settings = useSettingsStore()
const topup = useTopUpStore()
const checkError = ref(false)
const retryKey = ref(0)
const hasPaymentId = computed(
  () =>
    typeof route.query.order_id === 'string' &&
    /^[1-9]\d*$/.test(route.query.order_id),
)

watch(
  [() => route.query.order_id, retryKey],
  ([id], _, onCleanup) => {
    const controller = new AbortController()
    let timer
    let stopped = false
    onCleanup(() => {
      stopped = true
      clearTimeout(timer)
      controller.abort()
    })

    checkError.value = !hasPaymentId.value
    if (checkError.value) return

    async function poll() {
      try {
        const status = await topup.checkDepositStatus(id, controller.signal)
        if (stopped) return
        if (status === 'success') {
          await router.replace({ name: 'SuccessPaymentPage' })
        } else if (['error', 'cancelled'].includes(status)) {
          await router.replace({ name: 'FailPaymentPage' })
        } else if (status === 'pending') {
          timer = setTimeout(poll, 5000)
        } else {
          checkError.value = true
        }
      } catch {
        if (!stopped) checkError.value = true
      }
    }

    void poll()
  },
  { immediate: true },
)
</script>

<template>
  <PaymentStatusPanel
    :title="$t('pending_payment_title')"
    :icon="TimeIcon"
    tone="pending"
  >
    <p>{{ $t('pending_payment_message') }}</p>
    <p v-if="settings.supportEmail">
      {{ $t('pending_payment_support_message') }}
      <a :href="`mailto:${settings.supportEmail}`">{{
        settings.supportEmail
      }}</a>
    </p>
    <p v-if="checkError" role="alert" class="check-error">
      {{ $t('pending_payment_check_error') }}
    </p>
    <span v-else aria-hidden="true" class="checking" />
    <template #actions>
      <BaseButton
        v-if="checkError && hasPaymentId"
        variant="blockhaven-accent"
        @click="retryKey++"
      >
        {{ $t('pending_payment_retry') }}
      </BaseButton>
      <BaseButton
        variant="blockhaven"
        @click="router.push({ name: 'account' })"
      >
        {{ $t('pending_payment_go_to_account') }}
      </BaseButton>
      <BaseButton
        variant="blockhaven"
        @click="router.push({ name: 'HomePage' })"
      >
        {{ $t('pending_payment_back_to_home') }}
      </BaseButton>
    </template>
  </PaymentStatusPanel>
</template>

<style scoped>
.check-error {
  color: #ff9191;
}
.checking {
  justify-self: center;
  width: 24px;
  height: 24px;
  border: 3px solid var(--bh-border);
  border-top-color: var(--bh-accent);
  border-radius: 50%;
}
@media (prefers-reduced-motion: no-preference) {
  .checking {
    animation: spin 1s linear infinite;
  }
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
