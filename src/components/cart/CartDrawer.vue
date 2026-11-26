<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import { computed, useId } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useCartStore } from '@/stores/commerce/cart'
import { useCurrencyStore } from '@/stores/preferences/currency'
import { useToast } from '@/composables/useToast'
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'
import CurrencyExchangeRate from '@/components/commerce/CurrencyExchangeRate.vue'
import BaseModal from '@/components/base/BaseModal/BaseModal.vue'
import CartLineItem from './CartLineItem.vue'
import CartLoadStatus from './CartLoadStatus.vue'

const props = defineProps({ show: Boolean })
const emit = defineEmits(['close'])

const router = useRouter()
const cart = useCartStore()
const currency = useCurrencyStore()
const { t } = useI18n()
const toast = useToast()
const titleId = useId()

const fiatTotal = computed(() =>
  currency.formatPrice(currency.convertCoinsToFiat(cart.cartTotal)),
)

function handleClose() {
  if (props.show) emit('close')
}

async function handleQuantity(item, quantity) {
  if (cart.loading) return
  const result = await cart.setCartItemQuantity(
    item.productId,
    quantity,
    item.type,
  )
  if (!result.success)
    toast.error(result.message || t('blockhaven_cart_update_failed'))
}

function handleCheckout() {
  handleClose()
  router.push({ name: 'CheckoutPage' })
}
</script>

<template>
  <BaseModal
    class="cart-dialog"
    :aria-labelledby="titleId"
    :show="show"
    :close-label="$t('blockhaven_close_cart')"
    @close="handleClose"
  >
    <div v-if="show" class="cart-body">
      <h2 :id="titleId" class="bh-section-title">
        {{ $t('blockhaven_cart_title') }}
      </h2>
      <CartLoadStatus v-if="cart.loadError || cart.loadedCurrency === null" />
      <p v-else-if="!cart.formattedItems.length" class="empty">
        {{ $t('cart_drawer_empty') }}
      </p>
      <ul v-else class="cart-items">
        <CartLineItem
          v-for="item in cart.formattedItems"
          :key="item.cartId"
          :item="item"
          :loading="cart.loading"
          @quantity="handleQuantity(item, $event)"
        />
      </ul>
      <div v-if="cart.formattedItems.length" class="cart-total">
        <div>
          <p>{{ $t('blockhaven_cart_total') }}</p>
          <div class="conversion">
            <CurrencyExchangeRate /> · ≈ {{ fiatTotal }}
          </div>
        </div>
        <PriceFormatter
          :price="cart.cartTotal"
          text-classes="cart-total-value"
        />
      </div>
      <div class="cart-actions">
        <BaseButton
          variant="blockhaven"
          type="button"
          class="!min-h-14"
          @click="handleClose"
        >
          {{ $t('blockhaven_cart_continue') }}
        </BaseButton>
        <BaseButton
          variant="blockhaven-accent"
          type="button"
          class="!min-h-14"
          :disabled="!cart.formattedItems.length || cart.loading"
          @click="handleCheckout"
        >
          {{ $t('cart_drawer_checkout_button') }}
        </BaseButton>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
.cart-dialog {
  width: min(calc(100% - 32px), 680px);
}
.cart-body {
  display: grid;
  gap: 18px;
  padding: 20px;
}
.cart-body h2 {
  padding-inline-end: 38px;
  font-size: 28px;
  line-height: 1.55;
}
.empty {
  padding-block: 24px;
  color: var(--bh-muted);
}
.cart-items {
  display: grid;
  gap: 10px;
}
.cart-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  border-top: 1px solid var(--bh-border);
  padding-top: 18px;
  color: var(--bh-muted);
}
.cart-total :deep(.cart-total-value) {
  font-size: 24px;
}
.conversion {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 3px;
  color: var(--bh-subtle);
  font-size: 13px;
}
.conversion :deep(img) {
  filter: grayscale(1);
}

.cart-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(205px, 100%), 1fr));
  gap: 12px;
}
@media (min-width: 700px) {
  .cart-body {
    padding: 24px;
  }

  .cart-actions {
    grid-template-columns: minmax(0, 262fr) minmax(0, 340fr);
  }
}
@media (min-width: 1280px) {
  .cart-body {
    padding: 32px;
  }

  .cart-body h2 {
    font-size: 32px;
  }

  .cart-total :deep(.cart-total-value) {
    font-size: 32px;
  }
}
</style>
