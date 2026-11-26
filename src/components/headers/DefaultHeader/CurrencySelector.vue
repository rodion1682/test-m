<template>
  <div
    v-if="currencyStore.currencyOptions.length > 1"
    :class="menu ? 'w-full' : 'w-auto shrink-0'"
  >
    <CustomDropdown
      :model-value="currencyStore.currentCurrencyCode"
      :options="currencyStore.currencyOptions"
      :suffix-icon="ArrowDownIcon"
      :aria-label="$t('currency_selector_label')"
      :trigger-aria-label="`${$t('currency_selector_label')} ${currencyStore.currentCurrencyCode}`"
      :disabled="currencyStore.isLoading"
      :trigger-classes="
        menu ? 'h-[42px] border-white/10 bg-white/5' : 'border-none h-auto p-2'
      "
      :triggers="triggers"
      :container="container"
      :placement="menu ? 'bottom-start' : 'bottom'"
      :distance="menu ? 8 : 16"
      :delay="{ show: 0, hide: 120 }"
      @update:model-value="currencyStore.changeCurrency"
    >
      <span class="text-[14px] font-medium uppercase">{{
        currencyStore.currentCurrencyCode
      }}</span>
    </CustomDropdown>
  </div>
</template>

<script setup>
import { useCurrencyStore } from '@/stores/preferences/currency'
import CustomDropdown from '@/components/ui/CustomDropdown.vue'
import { ArrowDownIcon } from '@/components/icons'

defineProps({
  menu: { type: Boolean, default: false },
  container: { type: String, default: 'body' },
  triggers: { type: Array, default: () => [] },
})

const currencyStore = useCurrencyStore()
</script>
