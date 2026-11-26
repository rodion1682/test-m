<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'
import { useTopUpStore } from '@/stores/commerce/topup'
import { useCurrencyStore } from '@/stores/preferences/currency'
import { useSettingsStore } from '@/stores/preferences/settings'
import { computed, defineAsyncComponent, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import BalanceSummary from './BalanceSummary.vue'

const CheckoutModal = defineAsyncComponent(() => import('./CheckoutModal.vue'))
const { t } = useI18n()
const settings = useSettingsStore()
const currency = useCurrencyStore()
const topup = useTopUpStore()

const opened = ref(false)
const hasOpened = ref(false)
const error = ref('')
const amount = computed({
  get: () => topup.amount ?? '',
  set: value => {
    error.value = ''
    topup.setAmount(value)
  },
})
const minimum = computed(() => currency.formatPrice(settings.minTopUpAmount))
const presets = computed(() => currency.currentCurrency?.top_up_amounts || [])
const topUpLabel = computed(() => {
  if (!settings.isCurrentCurrency || topup.payableAmount <= 0)
    return t('balance_tab_top_up_button_label')
  const formatted = currency.formatPrice(
    topup.payableAmount,
    currency.currentCurrencyCode,
    { trailingZeroDisplay: 'stripIfInteger' },
  )
  return t('balance_tab_top_up_with_amount', { amount: formatted })
})

function handleTopUp() {
  if (!settings.isCurrentCurrency || opened.value) return
  const entered = Number(amount.value)
  const payable = topup.payableAmount

  if (!entered || Math.min(entered, payable) < settings.minTopUpAmount) {
    error.value = t('topup_min_fiat', { amount: minimum.value })
    return
  }
  if (
    settings.maxTopUpAmount > 0 &&
    Math.max(entered, payable) > settings.maxTopUpAmount
  ) {
    error.value = t('topup_max_fiat', {
      amount: currency.formatPrice(settings.maxTopUpAmount),
    })
    return
  }

  topup.setPaymentType('card')
  hasOpened.value = true
  opened.value = true
}
</script>

<template>
  <div class="account-stack">
    <BalanceSummary />

    <form class="account-panel" @submit.prevent="handleTopUp">
      <h2>{{ $t('balance_tab_top_up_title') }}</h2>
      <div class="balance-entry">
        <BaseInput
          v-model="amount"
          class="balance-amount"
          variant="blockhaven"
          type="number"
          name="amount"
          :label="$t('balance_tab_enter_amount')"
          placeholder="0.00"
          :min="currency.topUpStep"
          :step="currency.topUpStep"
          required
          :error="error"
          aria-describedby="account-topup-min"
        >
          <template #suffix>
            <span class="balance-currency">{{
              currency.currentCurrencySymbol
            }}</span>
          </template>
        </BaseInput>
        <div id="account-topup-min" class="balance-minimum">
          <template v-if="settings.isCurrentCurrency">
            <span>{{ $t('balance_tab_min_fiat', { amount: minimum }) }}</span>
            <div v-if="topup.tokens > 0" class="balance-preview">
              <span aria-hidden="true">·</span>
              {{ $t('topup_you_get') }}
              <PriceFormatter
                class="balance-preview-price"
                :price="topup.tokens"
                text-classes="balance-preview-value"
                currency-classes="size-3 shrink-0"
              />
            </div>
          </template>
          <template v-else-if="settings.error">{{
            $t('content_unavailable')
          }}</template>
          <span
            v-else
            class="account-placeholder rate-placeholder"
            aria-hidden="true"
          />
        </div>
        <div v-if="presets.length" class="balance-presets">
          <BaseButton
            v-for="preset in presets"
            :key="preset"
            variant="blockhaven"
            class="balance-preset"
            :aria-pressed="Number(amount) === Number(preset)"
            @click="amount = String(preset)"
          >
            {{ preset }} {{ currency.currentCurrencySymbol }}
          </BaseButton>
        </div>
      </div>
      <BaseButton
        class="balance-submit"
        type="submit"
        variant="blockhaven-accent"
        :disabled="!Number(amount) || !settings.isCurrentCurrency"
      >
        {{ topUpLabel }}
      </BaseButton>
    </form>
    <CheckoutModal v-if="hasOpened" :show="opened" @close="opened = false" />
  </div>
</template>

<style scoped>
.balance-preview-price :deep(img) {
  filter: grayscale(1);
}

.rate-placeholder {
  width: 64px;
  height: 16px;
}

.balance-entry {
  display: grid;
  gap: 8px;
}

.balance-amount :deep(label) {
  line-height: 22px;
}

.balance-amount :deep(input) {
  min-height: 56px;
  font-size: 20px;
}

.balance-currency {
  color: var(--bh-muted);
  font-size: 14px;
}

.balance-minimum,
.balance-preview {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  color: var(--bh-muted);
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
}

.balance-preview-price {
  gap: 4px;
  --bh-price-color: var(--bh-muted);
}

.balance-preview-price :deep(.balance-preview-value) {
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
}

.balance-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.balance-preset {
  min-height: 48px;
  padding-inline: 12px;
  font-size: 15px;
  font-weight: 700;
}

.balance-preset[aria-pressed='true'] {
  border-color: var(--bh-accent);
  background: var(--bh-accent);
  color: #2a1700;
}

.balance-submit {
  min-height: 52px;
  margin-top: 16px;
  padding-inline: 24px;
}

@media (min-width: 1200px) {
  .balance-entry {
    grid-template-areas: 'amount presets' 'hint hint';
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
    gap: 8px 0;
  }

  .balance-amount {
    grid-area: amount;
  }

  .balance-minimum {
    grid-area: hint;
  }

  .balance-presets {
    grid-area: presets;
    max-width: 420px;
    margin-top: 30px;
    margin-inline-start: 14px;
  }

  .balance-preset {
    min-width: 70px;
    min-height: 56px;
  }

  .balance-submit {
    min-height: 56px;
  }
}
</style>
