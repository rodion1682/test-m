<script setup>
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'
import CurrencyExchangeRate from '@/components/commerce/CurrencyExchangeRate.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { PlusIcon } from '@/components/icons'

defineProps({ balance: { type: [Number, String], default: 0 } })
</script>

<template>
  <aside class="checkout-panel wallet">
    <div class="wallet-heading">
      <h2>{{ $t('balance_tab_title') }}</h2>
      <CurrencyExchangeRate class="wallet-rate" />
    </div>
    <div class="wallet-total">
      <PriceFormatter
        :price="balance"
        currency-classes="size-6"
        text-classes="wallet-value"
      />
      <BaseButton
        as="RouterLink"
        variant="blockhaven"
        class="wallet-top-up"
        :to="{ name: 'account-balance' }"
      >
        <SvgIcon :icon="PlusIcon" class="size-3.5" inherit-color />
        {{ $t('checkout_top_up_action') }}
      </BaseButton>
    </div>
  </aside>
</template>

<style scoped>
.checkout-panel.wallet {
  border-color: var(--bh-wallet-border);
  background: var(--bh-wallet-background);
}
.wallet-heading,
.wallet-total {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}
.wallet-heading {
  color: var(--bh-muted);
  font-size: 14px;
  font-weight: 600;
}
.wallet-rate {
  color: var(--bh-subtle);
  font-size: 13px;
  font-weight: 400;
}
.wallet-total {
  margin-top: 10px;
}
.wallet-total :deep(.wallet-value) {
  font-family: var(--font-sans);
  font-size: 26px;
  font-weight: 700;
  line-height: 1.55;
}
.wallet-top-up {
  min-height: 44px;
  padding-inline: 14px;
  font-size: 14px;
}

@media (min-width: 620px) {
  .wallet-total :deep(.wallet-value) {
    font-size: 36px;
  }
}
</style>
