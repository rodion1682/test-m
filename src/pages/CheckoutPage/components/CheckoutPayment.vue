<script setup>
import { useId } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'
import coinIcon from '@/assets/images/coin.svg'
import visaIcon from '@/assets/images/visa.svg'
import mastercardIcon from '@/assets/images/mastercard.svg'
import CheckoutTerms from '../../../components/checkout/CheckoutTerms.vue'

defineProps({
  total: { type: Number, required: true },
  fiat: { type: String, required: true },
  quantity: { type: Number, required: true },
  methods: { type: Array, required: true },
  selected: { type: [String, Number], required: true },
  agreed: Boolean,
  termsError: { type: String, default: '' },
  blik: Boolean,
  submitDisabled: Boolean,
})
defineEmits(['method', 'agreement', 'blur'])

const titleId = useId()
</script>

<template>
  <section class="checkout-panel payment" :aria-labelledby="titleId">
    <h2 :id="titleId" class="checkout-panel-title">
      {{ $t('Payment method') }}
    </h2>
    <div class="methods" role="group" :aria-labelledby="titleId">
      <BaseButton
        v-for="method in methods"
        :key="method.value"
        variant="plain"
        class="method"
        :aria-pressed="selected === method.value"
        @click="$emit('method', method.value)"
      >
        <span class="method-dot" aria-hidden="true" />
        <span class="method-name">{{ method.label }}</span>
        <template v-if="method.value === 'legacy-card'">
          <img :src="visaIcon" alt="" class="method-brand" />
          <img :src="mastercardIcon" alt="Mastercard" class="method-brand" />
        </template>
        <img
          v-else-if="method.image"
          :src="method.image"
          alt=""
          class="method-brand"
        />
        <img
          v-else-if="method.value === 'balance'"
          :src="coinIcon"
          alt=""
          class="size-5"
        />
      </BaseButton>
    </div>

    <dl class="totals">
      <div class="item-count">
        <dt>{{ $t('product_list_items') }}</dt>
        <dd>{{ quantity }}</dd>
      </div>
      <div>
        <dt>{{ $t('blockhaven_cart_total') }}</dt>
        <dd>
          <PriceFormatter
            :price="total"
            currency-classes="size-5"
            text-classes="checkout-total-value"
          />
        </dd>
      </div>
      <div class="fiat">
        <dt class="sr-only">{{ $t('blockhaven_cart_total') }}</dt>
        <dd>
          <span aria-hidden="true">≈ </span><span>{{ fiat }}</span>
        </dd>
      </div>
    </dl>

    <CheckoutTerms
      :checked="agreed"
      :error="termsError"
      :blik="blik"
      @change="$emit('agreement', $event)"
      @blur="$emit('blur')"
    />
    <BaseButton
      type="submit"
      variant="blockhaven-accent"
      class="pay"
      :disabled="submitDisabled || !agreed"
    >
      {{ $t('checkout_topup_modal_pay_button') }}
      <span aria-hidden="true" class="pay-amount">
        <img :src="coinIcon" alt="" class="size-4" />
        {{ total.toFixed(2) }}
      </span>
    </BaseButton>
    <p v-if="!agreed" class="terms-hint">
      {{ $t('checkout_accept_terms_hint') }}
    </p>
  </section>
</template>

<style scoped>
.payment {
  display: grid;
  gap: 16px;
}
.methods {
  display: grid;
  gap: 8px;
}
.method {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 60px;
  padding: 12px;
  border: 1px solid var(--bh-border);
  border-radius: 14px;
  background: var(--bh-bg);
  text-align: start;
}
.method[aria-pressed='true'] {
  border-color: var(--bh-accent);
}
.method-name {
  flex: 1;
  font-size: 16px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.method-dot {
  display: grid;
  width: 20px;
  height: 20px;
  flex: none;
  place-items: center;
  border: 1px solid var(--bh-border);
  border-radius: 50%;
}
.method[aria-pressed='true'] .method-dot {
  border-color: var(--bh-accent);
}
.method[aria-pressed='true'] .method-dot::after {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--bh-accent);
  content: '';
}
.method-brand {
  width: auto;
  max-width: 60px;
  max-height: 20px;
  object-fit: contain;
}
.totals {
  border-top: 1px solid var(--bh-border);
  padding-top: 12px;
}
.totals > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.totals dt,
.item-count {
  color: var(--bh-muted);
  font-size: 15px;
}
.totals .fiat {
  justify-content: flex-end;
  color: var(--bh-subtle);
  font-size: 13px;
}
.totals :deep(.checkout-total-value) {
  font-family: var(--font-sans);
  font-size: 32px;
  line-height: 1.55;
}
.pay {
  min-height: 56px;
  font-family: var(--font-sans);
  font-size: 17px;
}
.pay:disabled {
  opacity: 0.62;
}
.pay-amount {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.terms-hint {
  color: var(--bh-subtle);
  font-size: 13px;
  text-align: center;
}

@media (min-width: 960px) {
  .method {
    min-height: 66px;
    padding-inline: 18px;
  }
}
</style>
