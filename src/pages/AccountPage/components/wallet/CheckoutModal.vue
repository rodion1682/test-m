<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import { useId } from 'vue'

import BaseCheckbox from '@/components/base/BaseCheckbox/BaseCheckbox.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseModal from '@/components/base/BaseModal/BaseModal.vue'
import CheckoutFields from '@/components/checkout/CheckoutFields.vue'
import CheckoutTerms from '@/components/checkout/CheckoutTerms.vue'
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'
import { useTopUpCheckout } from '../../composables/useTopUpCheckout'
import TopUpPaymentMethods from './TopUpPaymentMethods.vue'

const props = defineProps({ show: Boolean })
defineEmits(['close'])

const dialogId = useId()
const titleId = useId()
const {
  user,
  currency,
  settings,
  topup,
  countryOptions,
  details,
  errors,
  fiatDisplay,
  isBlik,
  method,
  termsAccepted,
  saveData,
  submitDisabled,
  updateField,
  validateField,
  pickMethod,
  switchCurrency,
  submit,
} = useTopUpCheckout(() => props.show)
</script>

<template>
  <BaseModal
    :id="dialogId"
    class="base-modal-backdrop wallet-checkout"
    :aria-labelledby="titleId"
    :aria-busy="topup.isLoading"
    :show="show"
    :close-label="$t('checkout_top_up_close')"
    :close-disabled="topup.isLoading"
    @close="$emit('close')"
  >
    <form v-if="show" class="topup-form" novalidate @submit.prevent="submit">
      <h2 :id="titleId" class="title">
        {{ $t('checkout_topup_modal_title') }}
      </h2>

      <div class="amount-entry">
        <BaseInput
          variant="blockhaven"
          :model-value="topup.amount ?? ''"
          :label="$t('checkout_topup_modal_amount_label')"
          :error="errors.amount"
          type="number"
          placeholder="0"
          :min="currency.topUpStep"
          :step="currency.topUpStep"
          required
          @update:model-value="topup.setAmount($event ?? '')"
        >
          <template #suffix>
            <span class="text-[var(--bh-muted)]">{{
              currency.currentCurrencySymbol
            }}</span>
          </template>
        </BaseInput>
        <div class="amount-presets">
          <BaseButton
            v-for="preset in currency.currentCurrency.top_up_amounts || []"
            :key="preset"
            :aria-pressed="Number(topup.amount) === Number(preset)"
            @click="topup.setAmount(preset)"
          >
            {{ preset }} {{ currency.currentCurrencySymbol }}
          </BaseButton>
        </div>
      </div>

      <CheckoutFields
        :form="details"
        :errors="errors"
        :countries="countryOptions"
        :email-disabled="!!user.userEmail"
        @input="updateField"
        @blur="validateField"
      />

      <BaseCheckbox v-model="saveData" variant="blockhaven">
        {{ $t('topup_save_billing') }}
      </BaseCheckbox>

      <TopUpPaymentMethods
        :managed="settings.hasManagedPaymentMethods"
        :methods="settings.allPaymentMethods"
        :selected="method?.id"
        :current-currency="currency.currentCurrencyCode"
        :currencies="currency.currencies"
        :dialog-id="dialogId"
        @select="pickMethod"
        @switch-currency="switchCurrency"
      />

      <CheckoutTerms
        :checked="termsAccepted"
        @change="termsAccepted = $event"
        top-up
        :error="errors.termsAccepted"
        :blik="isBlik"
      />
      <div class="payment-summary">
        <dl class="total">
          <div>
            <dt>{{ $t('topup_you_pay') }}</dt>
            <dd>{{ fiatDisplay }}</dd>
          </div>
          <div class="coin-total">
            <dt>{{ $t('topup_you_get') }}</dt>
            <dd>
              <PriceFormatter
                :price="topup.tokens"
                currency-classes="size-5"
                text-classes="coin-total-value"
              />
            </dd>
          </div>
        </dl>
        <BaseButton
          type="submit"
          variant="blockhaven-accent"
          class="pay"
          :disabled="submitDisabled"
        >
          {{ $t('topup_continue_to_payment') }}
        </BaseButton>
      </div>
      <p v-if="errors.general" role="alert" class="error">
        {{ errors.general }}
      </p>
    </form>
  </BaseModal>
</template>

<style scoped>
.wallet-checkout {
  width: min(calc(100% - 32px), 860px);
}
.topup-form {
  display: grid;
  gap: 16px;
  padding: 20px;
}
.title {
  padding-inline-end: 40px;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.035em;
}
.topup-form :deep(.checkout-panel-title) {
  font-size: 17px;
  font-weight: 700;
}
.amount-entry,
.payment-summary {
  display: grid;
  gap: 12px;
}
.amount-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.amount-presets button[aria-pressed='true'] {
  border-color: var(--bh-accent);
  background: var(--bh-accent);
  color: #2a1700;
}

.payment-summary {
  border-top: 1px solid var(--bh-border);
  padding-top: 16px;
}

.total {
  display: grid;
  gap: 4px;
  color: var(--bh-muted);
  font-size: 14px;
  font-weight: 400;
}

.total > div {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
}

.total dd {
  color: var(--bh-text);
  font-weight: 600;
}

.coin-total,
.coin-total :deep(.coin-total-value) {
  color: var(--bh-text);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.25;
}
.pay {
  min-height: 54px;
}
.error {
  color: #ff9191;
  text-align: center;
  font-size: 13px;
}

@media (min-width: 760px) {
  .amount-entry,
  .payment-summary {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .amount-presets {
    padding-top: 30px;
  }
  .payment-summary {
    align-items: end;
  }
  .topup-form :deep(.field-grid) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .pay {
    min-width: 220px;
  }
}

@media (min-width: 620px) {
  .topup-form {
    gap: 18px;
    padding: 26px;
  }
  .title {
    font-size: 32px;
  }
}
</style>
