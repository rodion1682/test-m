<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import BaseCheckbox from '@/components/base/BaseCheckbox/BaseCheckbox.vue'
import { useStaticPages } from '@/composables/useStaticPages'

const props = defineProps({
  checked: Boolean,
  error: { type: String, default: '' },
  blik: Boolean,
  topUp: Boolean,
})
defineEmits(['change', 'blur'])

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
        regulations: 'regulationsTitle',
      }
    : {
        terms: 'terms',
        refund: 'refund',
        privacy: 'privacy',
        regulations: 'regulations',
      },
)
const { termsPage, privacyPage, refundPage, getPageUrl } = useStaticPages()
const terms = computed(() => ({
  to: termsPage.value ? getPageUrl(termsPage.value) : '/terms-and-conditions',
  label: termsPage.value?.title || t('Terms and Conditions'),
}))
const privacy = computed(() => ({
  to: privacyPage.value ? getPageUrl(privacyPage.value) : '/privacy-policy',
  label: privacyPage.value?.title || t('Privacy Policy'),
}))
const refund = computed(() => ({
  to: refundPage.value ? getPageUrl(refundPage.value) : '/refund-policy',
  label: refundPage.value?.title || t('Refund Policy'),
}))
</script>

<template>
  <BaseCheckbox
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
      <template #[slotNames.regulations]>
        <a
          href="https://www.igoriacard.com/terms/BLIK/"
          target="_blank"
          rel="noopener noreferrer"
        >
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
a {
  color: var(--bh-accent);
}
a:hover {
  text-decoration: underline;
}
</style>
