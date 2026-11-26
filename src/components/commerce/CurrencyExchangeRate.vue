<template>
  <i18n-t
    keypath="currency_exchange_line"
    tag="span"
    scope="global"
    class="inline-flex items-center gap-1 whitespace-nowrap"
  >
    <template #currency>{{ currencyStore.currentCurrencySymbol }}</template>
    <template #coins>{{ coinsPerFiat }}</template>
    <template #coin
      ><img
        :src="coinSvg"
        :alt="$t('coins_label')"
        class="size-[14px] shrink-0"
    /></template>
  </i18n-t>
</template>

<script setup>
import { computed } from 'vue'
import { useCurrencyStore } from '@/stores/preferences/currency'
import coinSvg from '@/assets/images/coin.svg'

const currencyStore = useCurrencyStore()
const coinsPerFiat = computed(() =>
  Number((1 / currencyStore.getPreciseExchangeRate()).toFixed(4)),
)
</script>
