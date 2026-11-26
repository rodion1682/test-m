<script setup>
import { onMounted, ref, watch } from 'vue'
import { initializePreferences } from '@/composables/initializePreferences'
import BaseButton from '@/components/base/BaseButton.vue'
import CheckoutForm from './components/CheckoutForm.vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { ArrowLeftIcon } from '@/components/icons'
import { useCurrencyStore } from '@/stores/preferences/currency'
import { useCartStore } from '@/stores/commerce/cart'

const cart = useCartStore()
const currency = useCurrencyStore()
const preferencesReady = ref(false)

watch([preferencesReady, () => currency.currentCurrencyCode], ([ready]) => {
  if (ready) void cart.fetchCart()
})

onMounted(async () => {
  await initializePreferences()
  preferencesReady.value = true
})
</script>

<template>
  <section class="checkout-page" aria-labelledby="checkout-title">
    <div class="bh-shell">
      <header class="heading">
        <BaseButton
          as="RouterLink"
          variant="blockhaven"
          class="back"
          :to="{ name: 'ProductListPage' }"
          :aria-label="$t('checkout_back_to_store')"
        >
          <SvgIcon :icon="ArrowLeftIcon" class="size-5" inherit-color />
        </BaseButton>
        <h1 id="checkout-title">{{ $t('Checkout') }}</h1>
      </header>
      <CheckoutForm
        :total-price="cart.cartTotal"
        :cart-items="cart.formattedItems"
      />
    </div>
  </section>
</template>

<style scoped>
.checkout-page {
  padding-block: 16px 64px;
  background: var(--bh-hero-glow), var(--bh-bg);
  color: var(--bh-text);
  font-family: var(--font-sans);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.55;
}

.heading {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}
.heading h1 {
  font-family: var(--font-sans);
  font-size: 36px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.045em;
  overflow-wrap: anywhere;
}

.back {
  width: 48px;
  min-height: 48px;
  flex: none;
  padding: 0;
}
.checkout-page :deep(:focus-visible) {
  outline: 2px solid var(--bh-accent);
  outline-offset: 3px;
}

@media (min-width: 960px) {
  .checkout-page {
    padding-bottom: 112px;
  }
  .heading {
    margin-bottom: 36px;
  }
  .heading h1 {
    font-size: 60px;
  }
}
</style>
