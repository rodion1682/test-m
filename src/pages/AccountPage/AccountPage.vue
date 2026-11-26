<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/session/auth'
import { useUserStore } from '@/stores/account/user'
import { useToast } from '@/composables/useToast'
import BaseButton from '@/components/base/BaseButton.vue'
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'
import '@/assets/account.css'

const tabs = [
  { name: 'account-profile', label: 'account_tab_profile' },
  { name: 'account-balance', label: 'account_tab_balance' },
  { name: 'account-order-history', label: 'account_tab_orders' },
  { name: 'account-transactions', label: 'account_tab_transactions' },
]
const router = useRouter()
const { t } = useI18n()
const auth = useAuthStore()
const user = useUserStore()
const toast = useToast()
const loggingOut = ref(false)
const identityLoading = computed(() => !user.user && !user.error)

async function handleLogout() {
  if (loggingOut.value) return
  loggingOut.value = true
  try {
    await auth.logout()
    await router.push({ name: 'HomePage' })
    toast.success(t('logout_success'))
  } catch {
    toast.error(t('logout_failed'))
  } finally {
    loggingOut.value = false
  }
}
</script>

<template>
  <div class="bh-content-glow">
    <div class="account-page bh-shell">
      <h1 class="bh-section-title">{{ $t('account_my_profile_title') }}</h1>
      <div class="account-layout">
        <aside class="account-panel account-sidebar">
          <div class="account-identity" :aria-busy="identityLoading">
            <template v-if="identityLoading">
              <span
                class="account-placeholder identity-name"
                aria-hidden="true"
              />
              <span
                class="account-placeholder identity-email"
                aria-hidden="true"
              />
            </template>
            <template v-else>
              <p v-if="user.user?.nickname" class="account-name">
                {{ user.user.nickname }}
              </p>
              <p v-if="user.userEmail">{{ user.userEmail }}</p>
            </template>
          </div>
          <nav :aria-label="$t('account_my_profile_title')">
            <RouterLink
              v-for="tab in tabs"
              :key="tab.name"
              :to="{ name: tab.name }"
            >
              {{ $t(tab.label) }}
              <PriceFormatter
                v-if="
                  tab.name === 'account-balance' && user.userBalance != null
                "
                :price="user.userBalance"
                class="account-nav-price"
                text-classes="account-nav-value"
                currency-classes="account-nav-coin shrink-0"
              />
            </RouterLink>
          </nav>
          <BaseButton
            variant="plain"
            class="account-logout"
            :disabled="loggingOut"
            @click="handleLogout"
          >
            {{ $t('logout_button') }}
          </BaseButton>
        </aside>
        <div class="account-content">
          <RouterView />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.identity-name {
  width: 96px;
  height: 18px;
  margin-block: 4px;
}

.identity-email {
  width: 136px;
  height: 14px;
  margin-block: 6px;
}

.account-sidebar nav {
  border-top: 1px solid var(--bh-border);
  padding-top: 10px;
}

.account-sidebar nav a[aria-current='page'] {
  border-color: transparent;
  background: rgb(255 181 71 / 12%);
  color: var(--bh-accent);
}

.account-nav-price {
  min-width: 0;
  gap: 4px;
  margin-inline-start: auto;
  --bh-price-color: var(--bh-muted);
}

.account-nav-price :deep(.account-nav-value) {
  display: block;
  min-width: 0;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.account-nav-price :deep(.account-nav-coin) {
  width: 11px;
  height: 11px;
  filter: grayscale(1);
}

.account-logout {
  width: 100%;
  min-height: 48px;
  border: 1px solid var(--bh-border);
  border-radius: 10px;
  padding: 6px 10px;
  color: #ff8a96;
  font-size: 14px;
  font-weight: 700;
  text-align: start;
}

.account-logout:hover {
  background: rgb(255 138 150 / 8%);
}

@media (min-width: 960px) {
  .account-sidebar {
    padding: 20px;
  }

  .account-sidebar nav {
    margin-block: 20px 16px;
    padding-top: 14px;
  }
}
</style>
