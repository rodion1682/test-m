<script setup>
import { computed } from 'vue'
import { Menu } from 'floating-vue'
import BaseButton from '@/components/base/BaseButton.vue'
import visaLogo from '@/assets/images/visa.svg'
import mastercardLogo from '@/assets/images/mastercard.svg'

const props = defineProps({
  managed: Boolean,
  methods: { type: Array, required: true },
  selected: { type: [String, Number], default: null },
  currentCurrency: { type: String, required: true },
  currencies: { type: Array, required: true },
  dialogId: { type: String, required: true },
})
defineEmits(['select', 'switch-currency'])

const siteCodes = computed(
  () => new Set(props.currencies.map(currency => currency.code)),
)

function currencyChoices(method) {
  return (method.currencies || []).filter(code => siteCodes.value.has(code))
}

function isCard(method) {
  const code = String(method.code || '').toLowerCase()
  return ['card', 'visa', 'mastercard'].some(alias => code.includes(alias))
}
</script>

<template>
  <fieldset class="method-list">
    <legend class="sr-only">
      {{ $t('checkout_topup_modal_choose_payment') }}
    </legend>

    <template v-if="managed">
      <template v-for="method in methods" :key="method.id">
        <BaseButton
          v-if="method.available"
          variant="plain"
          class="method"
          :aria-pressed="selected === method.id"
          :aria-label="method.title"
          :aria-describedby="
            isCard(method) ? dialogId + '-card-' + method.id : undefined
          "
          @click="$emit('select', method.id)"
        >
          <span class="method-marker" aria-hidden="true" />
          <span class="method-info">
            <span>{{ method.title }}</span>
            <span
              v-if="isCard(method)"
              :id="dialogId + '-card-' + method.id"
              class="method-hint"
            >
              {{ $t('topup_card_payment_hint') }}
            </span>
          </span>
          <span
            v-if="method.image_url || isCard(method)"
            class="method-brands"
            aria-hidden="true"
          >
            <img v-if="method.image_url" :src="method.image_url" alt="" />
            <template v-else>
              <img :src="visaLogo" alt="" />
              <img :src="mastercardLogo" alt="" />
            </template>
          </span>
        </BaseButton>
        <Menu
          v-else
          theme="pay-method-hint-theme"
          :container="`#${dialogId}`"
          placement="top"
          :distance="8"
          :triggers="['hover', 'click']"
          :popper-triggers="['hover']"
          :delay="{ show: 0, hide: 120 }"
        >
          <BaseButton variant="plain" class="method" aria-disabled="true">
            <span class="method-marker" aria-hidden="true" />
            <span class="method-info">{{ method.title }}</span>
            <img v-if="method.image_url" :src="method.image_url" alt="" />
          </BaseButton>
          <template #popper="{ hide }">
            <div class="currency-choices">
              <BaseButton
                v-for="code in currencyChoices(method)"
                :key="code"
                variant="plain"
                class="currency-choice"
                @click="$emit('switch-currency', method.id, code, hide)"
              >
                {{
                  $t('checkout_topup_change_currency_to', { currency: code })
                }}
              </BaseButton>
              <span v-if="!currencyChoices(method).length">
                {{
                  $t('checkout_topup_method_unavailable_in_currency', {
                    currency: currentCurrency,
                  })
                }}
              </span>
            </div>
          </template>
        </Menu>
      </template>
      <p
        v-if="!methods.some(method => method.available)"
        class="method-error"
        role="status"
      >
        {{ $t('checkout_topup_no_payment_methods') }}
      </p>
    </template>
    <div v-else class="method method--selected">
      <span class="method-marker" aria-hidden="true" />
      <div class="method-info">
        <p>{{ $t('topup_bank_card') }}</p>
        <p class="method-hint">{{ $t('topup_card_payment_hint') }}</p>
      </div>
      <span class="method-brands">
        <img :src="visaLogo" alt="Visa" />
        <img :src="mastercardLogo" alt="Mastercard" />
      </span>
    </div>
  </fieldset>
</template>

<style scoped>
.method-list {
  display: grid;
  min-width: 0;
  gap: 8px;
}
.method {
  display: flex;
  width: 100%;
  min-height: 66px;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  padding: 12px 14px;
  border: 1px solid var(--bh-border);
  border-radius: 12px;
  background: var(--bh-bg);
  color: var(--bh-text);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  text-align: start;
  overflow-wrap: anywhere;
}
.method-marker {
  display: grid;
  width: 22px;
  height: 22px;
  flex: none;
  place-items: center;
  border: 1px solid var(--bh-border);
  border-radius: 7px;
}

.method-marker::before {
  width: 12px;
  height: 12px;
  border-radius: 4px;
  content: '';
}

.method:is([aria-pressed='true'], .method--selected),
.method:is([aria-pressed='true'], .method--selected) .method-marker {
  border-color: var(--bh-accent);
}

.method:is([aria-pressed='true'], .method--selected) .method-marker::before {
  background: var(--bh-accent);
}

.method-info {
  flex: 1 1 90px;
  min-width: 0;
}

.method-hint {
  display: block;
  margin-top: 2px;
  color: var(--bh-muted);
  font-size: 12px;
  font-weight: 400;
}

.method-brands {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-inline-start: auto;
}
.method[aria-disabled='true'] {
  opacity: 0.6;
}
.method img {
  max-width: 68px;
  max-height: 22px;
  object-fit: contain;
}
.method-error {
  color: #ff9191;
  font-size: 13px;
}
.currency-choices {
  display: grid;
  gap: 4px;
  padding: 8px;
}
.currency-choice {
  min-height: 40px;
  padding: 6px 8px;
  border-radius: 8px;
  text-align: left;
}
.currency-choice:hover {
  background: rgb(255 255 255 / 8%);
}
</style>

<style>
.v-popper--theme-pay-method-hint-theme .v-popper__inner {
  border: 1px solid var(--bh-border);
  border-radius: 10px;
  background: var(--bh-panel);
  color: var(--bh-text);
  box-shadow: 0 8px 24px rgb(0 0 0 / 40%);
}
.v-popper--theme-pay-method-hint-theme .v-popper__arrow-container {
  display: none;
}
</style>
