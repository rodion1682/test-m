<script setup>
import { computed } from 'vue'
import { useSettingsStore } from '@/stores/preferences/settings'
import { twMerge } from 'tailwind-merge'
import coinSvg from '@/assets/images/coin.svg'

const props = defineProps({
  price: {
    type: [Number, String],
    default: null,
  },
  currency: {
    type: Object,
    default: null,
  },
  textClasses: {
    type: String,
    default: 'text-[24px] font-bold leading-[150%]',
  },
  currencyClasses: {
    type: String,
    default: '',
  },
})

const settingsStore = useSettingsStore()

const internalCurrency = computed(
  () => settingsStore.settings?.internal_currency,
)

const currencyToDisplay = computed(() => {
  if (props.currency) {
    return {
      name: props.currency.code,
      symbol: props.currency.symbol,
      decimalPlaces: props.currency.decimal_places,
    }
  }
  return {
    name: internalCurrency.value?.name || 'Coins',
    symbol: 'coin',
    decimalPlaces: 2,
  }
})

const isInternalCurrency = computed(() => {
  return !props.currency || currencyToDisplay.value.symbol === 'coin'
})

const currencyImage = computed(() => {
  return isInternalCurrency.value ? coinSvg : null
})

const formattedPrice = computed(() => {
  if (props.price === null || props.price === undefined) return null
  const numericPrice = Number(props.price)
  if (isNaN(numericPrice)) return null

  const decimalPlaces =
    currencyToDisplay.value.decimalPlaces !== undefined
      ? currencyToDisplay.value.decimalPlaces
      : 2

  return numericPrice.toFixed(decimalPlaces)
})
</script>

<template>
  <div
    :class="twMerge('price-formatter flex items-center gap-2', $attrs.class)"
  >
    <div
      v-if="currencyToDisplay.symbol"
      :class="
        twMerge('flex size-6 items-center justify-center', currencyClasses)
      "
    >
      <img
        v-if="isInternalCurrency"
        :src="currencyImage"
        :alt="currencyToDisplay.name"
        class="h-full w-full object-contain"
      />
      <span v-else :class="twMerge('font-bold', textClasses)">
        {{ currencyToDisplay.symbol }}
      </span>
    </div>

    <div
      v-if="formattedPrice"
      :class="
        twMerge(
          'flex items-center text-[14px] font-bold leading-none',
          textClasses,
        )
      "
    >
      {{ formattedPrice }}
    </div>

    <div
      v-else-if="currencyToDisplay.name"
      :class="
        twMerge(
          'flex items-center text-[14px] font-bold leading-none',
          textClasses,
        )
      "
    >
      {{ currencyToDisplay.name }}
    </div>
  </div>
</template>

<style scoped>
.price-formatter {
  color: var(--bh-price-color, var(--bh-text));
}
</style>
