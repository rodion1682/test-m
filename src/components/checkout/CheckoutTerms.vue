<script setup>
import BaseCheckbox from '@/components/base/BaseCheckbox/BaseCheckbox.vue'
import { useStaticPages } from '@/composables/useStaticPages'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  checked: Boolean,
  error: { type: String, default: '' },
  blik: Boolean,
  topUp: Boolean,
})
defineEmits(['change', 'blur'])

const blikRegulationsUrl =
  'https://www.igoriacard.com/en/wp-content/uploads/sites/2/2024/11/Regulamin_Pojedynczej_Transakcji_BLIK_IgoriaCard_EN_20240614.pdf'

const { t } = useI18n()
const keypath = computed(() => {
  if (props.topUp)
    return props.blik
      ? 'checkout_topup_modal_terms_text_blik'
      : 'checkout_topup_modal_terms_text'
  return props.blik
    ? 'checkout_terms_checkbox_text_blik'
    : 'checkout_terms_checkbox_text'
})
const slotNames = computed(() =>
  props.topUp
    ? {
        terms: 'termsTitle',
        refund: 'refundTitle',
        privacy: 'privacyTitle',
      }
    : {
        terms: 'terms',
        refund: 'refund',
        privacy: 'privacy',
      },
)
const { termsPage, privacyPage, refundPage, getPageUrl } = useStaticPages()
const terms = computed(() => ({
  to: termsPage.value ? getPageUrl(termsPage.value) : '/terms-and-conditions',
  label: props.topUp
    ? termsPage.value?.title || t('Terms and Conditions')
    : t('checkout_terms_of_service'),
}))
const privacy = computed(() => ({
  to: privacyPage.value ? getPageUrl(privacyPage.value) : '/privacy-policy',
  label: props.topUp
    ? privacyPage.value?.title || t('Privacy Policy')
    : t('footer_privacy_policy'),
}))
const refund = computed(() => ({
  to: refundPage.value ? getPageUrl(refundPage.value) : '/refund-policy',
  label: (props.topUp && refundPage.value?.title) || t('Refund Policy'),
}))
</script>

<template>
  <BaseCheckbox
    :class="{ 'product-consent': !topUp }"
    :model-value="checked"
    :error="error"
    variant="topup"
    label-classes="terms-copy"
    required
    @update:model-value="$emit('change', $event)"
    @blur="$emit('blur')"
  >
    <i18n-t :keypath="keypath" tag="span" scope="global">
      <template #[slotNames.terms]>
        <RouterLink :to="terms.to" target="_blank" rel="noopener noreferrer">{{
          terms.label
        }}</RouterLink>
      </template>
      <template #[slotNames.refund]>
        <RouterLink :to="refund.to" target="_blank" rel="noopener noreferrer">{{
          refund.label
        }}</RouterLink>
      </template>
      <template #[slotNames.privacy]>
        <RouterLink
          :to="privacy.to"
          target="_blank"
          rel="noopener noreferrer"
          >{{ privacy.label }}</RouterLink
        >
      </template>
      <template v-if="blik && !topUp" #regulations>
        <a :href="blikRegulationsUrl" target="_blank" rel="noopener noreferrer">
          {{ $t('Regulations on Providing the BLIK Service') }}
        </a>
      </template>
    </i18n-t>
  </BaseCheckbox>
</template>

<style scoped>
:deep(.checkbox) {
  --checkbox-size: 20px;
  --checkbox-offset: 1px;
  align-items: flex-start;
  gap: 12px;
}
:deep(.terms-copy) {
  font-size: 13px;
  line-height: 1.6;
}
.product-consent :deep(.terms-copy) {
  color: var(--bh-subtle);
}
.product-consent a:focus-visible {
  outline: 2px solid var(--bh-accent);
  outline-offset: 2px;
}
@media (forced-colors: none) {
  .product-consent
    :deep(
      .checkbox-input:not(:checked):not([aria-invalid='true']) + .checkbox-glyph
    ) {
    border-color: var(--bh-subtle);
    background: var(--bh-bg);
  }
}

a {
  color: var(--bh-accent);
}
a:hover {
  text-decoration: underline;
}
</style>
