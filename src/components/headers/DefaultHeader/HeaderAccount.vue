<script setup>
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { WalletPlusIcon } from '@/components/icons'
import { useId } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/session/auth'
import { useUserStore } from '@/stores/account/user'
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'
import ProfileDropdownMenu from './ProfileDropdownMenu.vue'
import HeaderCartButton from './HeaderCartButton.vue'

defineEmits(['open-cart', 'logout'])

const route = useRoute()
const auth = useAuthStore()
const user = useUserStore()
const walletAmountId = useId()
</script>

<template>
  <div class="header-account">
    <template v-if="auth.isAuthenticated">
      <div class="wallet">
        <RouterLink
          :to="{ name: 'account-balance' }"
          class="wallet-link"
          :aria-label="$t('Wallet')"
          :aria-describedby="walletAmountId"
        >
          <PriceFormatter
            :id="walletAmountId"
            :price="user.userBalance ?? 0"
            class="wallet-amount"
            currency-classes="wallet-coin shrink-0"
            text-classes="wallet-value text-base font-bold"
          />
        </RouterLink>
        <BaseButton
          as="RouterLink"
          variant="plain"
          class="top-up"
          :to="{ name: 'account-balance' }"
          :aria-label="$t('blockhaven_top_up')"
        >
          <SvgIcon :icon="WalletPlusIcon" class="size-4" inherit-color />
        </BaseButton>
      </div>
      <HeaderCartButton @open="$emit('open-cart')" />
      <ProfileDropdownMenu :email="user.userEmail" @logout="$emit('logout')" />
    </template>
    <template v-else>
      <BaseButton
        as="RouterLink"
        variant="blockhaven"
        :to="{ name: 'Login', query: { redirect: route.fullPath } }"
      >
        {{ $t('blockhaven_log_in') }}
      </BaseButton>
      <BaseButton
        as="RouterLink"
        variant="blockhaven-accent"
        :to="{ name: 'Register', query: { redirect: route.fullPath } }"
      >
        {{ $t('Register') }}
      </BaseButton>
    </template>
  </div>
</template>

<style scoped>
.header-account {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
}

.wallet {
  display: flex;
  min-width: 0;
  align-items: center;
  border: 1px solid rgb(255 181 71 / 30%);
  border-radius: 13px;
  padding-inline: 6px;
  background: rgb(255 181 71 / 8%);
  color: var(--bh-text);
}

.wallet-link {
  display: flex;
  min-width: 0;
  min-height: 44px;
  align-items: center;
}

.wallet-amount {
  min-width: 0;
  gap: 4px;
}

.wallet-amount :deep(.wallet-coin) {
  width: 16px;
  height: 16px;
}

.wallet-amount :deep(.wallet-value) {
  display: block;
  overflow: hidden;
  font-size: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.top-up {
  display: none;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 9px;
  background: var(--bh-accent);
  color: #2a1700;
}

.top-up:hover {
  background: #ffc46a;
}

@media (min-width: 768px) {
  .header-account,
  .wallet {
    gap: 10px;
  }

  .wallet {
    min-height: 46px;
    padding: 4px 5px 4px 14px;
  }

  .wallet-link {
    min-height: 0;
  }

  .wallet-amount {
    gap: 8px;
  }

  .wallet-amount :deep(.wallet-coin) {
    width: 24px;
    height: 24px;
  }

  .wallet-amount :deep(.wallet-value) {
    font-size: 16px;
  }

  .top-up {
    display: grid;
  }
}
</style>
