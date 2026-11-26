<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/stores/account/user'
import { useSettingsStore } from '@/stores/preferences/settings'
import BaseButton from '@/components/base/BaseButton.vue'
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'
import CurrencyExchangeRate from '@/components/commerce/CurrencyExchangeRate.vue'

const user = useUserStore()
const settings = useSettingsStore()
const balanceLoading = computed(() => user.userBalance == null && !user.error)

function retryBalance() {
  void user.fetchProfile().catch(() => {})
}
</script>

<template>
  <section
    class="account-panel balance-panel"
    aria-labelledby="wallet-balance-title"
  >
    <div class="balance-total">
      <h2 id="wallet-balance-title">{{ $t('balance_tab_title') }}</h2>
      <PriceFormatter
        v-if="user.userBalance != null"
        :price="user.userBalance"
        class="balance-price"
        text-classes="balance-value"
        currency-classes="balance-coin shrink-0"
      />
      <div v-else-if="balanceLoading" role="status">
        <span class="sr-only">{{ $t('content_loading') }}</span>
        <span
          class="account-placeholder balance-placeholder"
          aria-hidden="true"
        />
      </div>
      <div v-else>
        <p role="alert">{{ $t('content_unavailable') }}</p>
        <BaseButton variant="blockhaven" class="mt-3" @click="retryBalance">
          {{ $t('content_retry') }}
        </BaseButton>
      </div>
    </div>
    <div
      v-if="settings.isCurrentCurrency || !settings.error"
      class="balance-rate"
    >
      <CurrencyExchangeRate v-if="settings.isCurrentCurrency" />
      <span
        v-else
        class="account-placeholder rate-placeholder"
        aria-hidden="true"
      />
    </div>
  </section>
</template>

<style scoped>
.balance-panel {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  border-color: var(--bh-wallet-border);
  background: var(--bh-wallet-background);
}

.balance-total {
  min-width: 0;
}

.balance-panel h2 {
  margin-bottom: 4px;
  color: var(--bh-muted);
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
}

.balance-price :deep(.balance-value) {
  display: block;
  min-width: 0;
  color: var(--bh-text);
  font-size: 40px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.05em;
  overflow-wrap: anywhere;
}

.balance-price :deep(.balance-coin) {
  width: 36px;
  height: 36px;
}

.balance-placeholder {
  width: 108px;
  height: 46px;
}

.balance-rate {
  display: flex;
  align-items: center;
  min-height: 44px;
  border-radius: 12px;
  padding: 8px 14px;
  background: rgb(255 255 255 / 6%);
  color: var(--bh-link);
  font-size: 14px;
  font-weight: 600;
}

.balance-rate :deep(img) {
  filter: grayscale(1);
}

.rate-placeholder {
  width: 64px;
  height: 16px;
}

@media (min-width: 1200px) {
  .balance-panel {
    padding: 32px;
  }

  .balance-price :deep(.balance-value) {
    font-size: 56px;
  }

  .balance-price :deep(.balance-coin) {
    width: 46px;
    height: 46px;
  }

  .balance-placeholder {
    height: 64px;
  }
}
</style>
