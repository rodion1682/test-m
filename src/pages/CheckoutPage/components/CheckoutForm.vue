<script setup>
import { computed, toRef } from 'vue'
import { useCurrencyStore } from '@/stores/preferences/currency'
import { useUserStore } from '@/stores/account/user'
import BaseButton from '@/components/base/BaseButton.vue'
import CheckoutBalance from './CheckoutBalance.vue'
import CheckoutFields from '../../../components/checkout/CheckoutFields.vue'
import CheckoutItems from './CheckoutItems.vue'
import CheckoutPayment from './CheckoutPayment.vue'
import { useCheckoutOrder } from '../composables/useCheckoutOrder'

const props = defineProps({
  totalPrice: { type: Number, required: true },
  cartItems: { type: Array, required: true },
})

const emit = defineEmits(['order-complete'])
const currency = useCurrencyStore()
const user = useUserStore()
const {
  form,
  errors,
  countryOptions,
  methods,
  isBlik,
  nickname,
  submitDisabled,
  loadDetails,
  updateField,
  validateField,
  submit,
} = useCheckoutOrder(toRef(props, 'cartItems'), result =>
  emit('order-complete', result),
)

const fiatTotal = computed(() =>
  currency.formatPrice(currency.convertCoinsToFiat(props.totalPrice)),
)
const quantity = computed(() =>
  props.cartItems.reduce((sum, item) => sum + Number(item.quantity), 0),
)
</script>

<template>
  <form class="checkout-layout" novalidate @submit.prevent="submit">
    <div class="checkout-column">
      <CheckoutItems :items="cartItems" />
      <div v-if="!user.user && user.error" class="checkout-panel">
        <p role="alert">{{ $t('checkout_profile_unavailable') }}</p>
        <BaseButton class="mt-3" @click="loadDetails">
          {{ $t('content_retry') }}
        </BaseButton>
      </div>
      <p
        v-else-if="cartItems.length && nickname === ''"
        class="checkout-panel"
        role="status"
      >
        {{ $t('account_nickname_missing') }}
      </p>
      <CheckoutFields
        :form="form"
        :errors="errors"
        :countries="countryOptions"
        @input="updateField"
        @blur="validateField"
      />
    </div>
    <div class="checkout-column">
      <CheckoutBalance :balance="user.userBalance ?? 0" />
      <CheckoutPayment
        :total="totalPrice"
        :quantity="quantity"
        :fiat="fiatTotal"
        :methods="methods"
        :selected="form.paymentMethod"
        :agreed="form.agreeToTerms"
        :terms-error="errors.agreeToTerms"
        :blik="isBlik"
        :submit-disabled="submitDisabled"
        @method="updateField('paymentMethod', $event)"
        @agreement="updateField('agreeToTerms', $event)"
        @blur="validateField('agreeToTerms')"
      />
    </div>
  </form>
</template>

<style scoped>
.checkout-layout,
.checkout-column {
  display: grid;
  align-content: start;
  gap: 16px;
}

.checkout-layout :deep(:where(.checkout-panel)) {
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--bh-border);
  border-radius: 22px;
  background: var(--bh-panel);
}

.checkout-layout :deep(.checkout-panel-title) {
  font-family: var(--font-sans);
  font-size: 21px;
  font-weight: 600;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

@media (min-width: 960px) {
  .checkout-layout {
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    gap: 20px;
  }
  .checkout-layout :deep(.checkout-panel) {
    padding: 24px;
  }
}
</style>
