<script setup>
import { watch } from 'vue'
import { useTransactionStore } from '@/stores/account/transaction'
import { useCurrencyStore } from '@/stores/preferences/currency'
import { useLanguageStore } from '@/stores/preferences/language'
import AccountHistoryTable from './AccountHistoryTable.vue'

const transactions = useTransactionStore()
const currency = useCurrencyStore()
const language = useLanguageStore()

watch(
  [() => currency.currentCurrencyCode, () => language.currentLanguageId],
  () => transactions.fetchTransactions(),
  { immediate: true },
)
</script>

<template>
  <AccountHistoryTable
    kind="transactions"
    :records="transactions.transactions"
    :loading="transactions.loading"
    :error="transactions.error ?? ''"
    :page="transactions.currentPage"
    :total-pages="transactions.totalPages"
    @page="transactions.setCurrentPage"
    @retry="transactions.fetchTransactions"
  />
</template>
