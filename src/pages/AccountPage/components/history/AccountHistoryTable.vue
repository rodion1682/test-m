<script setup>
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import AccountHistoryRows from './AccountHistoryRows.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BasePagination from '@/components/base/BasePagination.vue'

const props = defineProps({
  kind: { type: String, required: true },
  records: { type: Array, required: true },
  loading: Boolean,
  error: { type: String, default: '' },
  page: { type: Number, required: true },
  totalPages: { type: Number, required: true },
})
defineEmits(['page', 'retry'])

const { t } = useI18n()
const tableId = useId()
const isOrder = computed(() => props.kind === 'orders')
const title = computed(() =>
  isOrder.value
    ? t('order_history_title')
    : t('transaction_history_page_title'),
)
const columns = computed(() => [
  { key: 'id', label: t('order_history_table_header_id') },
  { key: 'date', label: t('order_history_table_header_date') },
  { key: 'item', label: t('order_history_table_header_item') },
  {
    key: 'amount',
    label: isOrder.value
      ? t('order_history_table_header_total')
      : t('transaction_history_table_header_amount'),
  },
  { key: 'status', label: t('order_history_table_header_status') },
])
const showSkeleton = computed(() => props.loading && !props.records.length)
</script>

<template>
  <section class="account-panel">
    <h2>{{ title }}</h2>
    <p role="status" class="sr-only">
      <template v-if="loading">
        {{
          isOrder
            ? $t('order_history_loading')
            : $t('transaction_history_loading')
        }}
      </template>
    </p>
    <div
      v-if="loading || records.length"
      class="history-table"
      role="region"
      :aria-label="title"
      :aria-busy="loading"
    >
      <table role="table">
        <caption class="sr-only">
          {{
            title
          }}
        </caption>
        <colgroup>
          <col
            v-for="column in columns"
            :key="column.key"
            :class="'history-col-' + column.key"
          />
        </colgroup>
        <thead role="rowgroup">
          <tr role="row">
            <th
              v-for="column in columns"
              :id="tableId + '-' + column.key"
              :key="column.key"
              scope="col"
              role="columnheader"
            >
              {{ column.label }}
            </th>
          </tr>
        </thead>
        <AccountHistoryRows
          :columns="columns"
          :records="records"
          :table-id="tableId"
          :is-order="isOrder"
          :show-skeleton="showSkeleton"
        />
      </table>
    </div>
    <div v-else-if="error" class="history-empty">
      <p role="alert">{{ $t('content_unavailable') }}</p>
      <BaseButton variant="blockhaven" @click="$emit('retry')">
        {{ $t('content_retry') }}
      </BaseButton>
    </div>
    <div v-else class="history-empty">
      <p>
        {{
          isOrder
            ? $t('order_history_no_orders')
            : $t('transaction_history_no_transactions')
        }}
      </p>
      <BaseButton
        v-if="isOrder"
        as="RouterLink"
        variant="blockhaven"
        :to="{ name: 'ProductListPage' }"
      >
        {{ $t('order_history_start_shopping') }}
      </BaseButton>
    </div>
    <BasePagination
      v-if="totalPages > 1"
      :label="title"
      :page="page"
      :pages="totalPages"
      @page="$emit('page', $event)"
    />
  </section>
</template>

<style scoped>
.history-table {
  min-width: 0;
  container: account-history / inline-size;
}

.history-table table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-weight: 400;
}

.history-col-id {
  width: 11%;
}

.history-col-date {
  width: 26%;
}

.history-col-amount {
  width: 21%;
}

.history-col-status {
  width: 17%;
}

.history-table th {
  border-bottom: 1px solid var(--bh-border);
  padding: 12px 10px;
  color: var(--bh-muted);
  font-weight: 600;
  text-align: start;
  overflow-wrap: anywhere;
}

.history-empty {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  color: var(--bh-muted);
}

@container account-history (560px <= width < 840px) {
  .history-col-status {
    width: 144px;
  }
}

@container account-history (width < 560px) {
  .history-table table {
    display: block;
  }

  .history-table colgroup {
    display: none;
  }

  .history-table thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}
</style>
