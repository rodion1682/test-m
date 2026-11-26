<script setup>
import { watch } from 'vue'
import { useOrderStore } from '@/stores/commerce/order'
import { useCurrencyStore } from '@/stores/preferences/currency'
import { useLanguageStore } from '@/stores/preferences/language'
import AccountHistoryTable from './AccountHistoryTable.vue'

const orderStore = useOrderStore()
const currency = useCurrencyStore()
const language = useLanguageStore()

watch(
  [() => currency.currentCurrencyCode, () => language.currentLanguageId],
  () => orderStore.fetchOrderHistory(),
  { immediate: true },
)
</script>

<template>
  <AccountHistoryTable
    kind="orders"
    :records="orderStore.orders"
    :loading="orderStore.loading"
    :error="orderStore.error ?? ''"
    :page="orderStore.currentPage"
    :total-pages="orderStore.totalPages"
    @page="orderStore.setCurrentPage"
    @retry="orderStore.fetchOrderHistory"
  />
</template>
