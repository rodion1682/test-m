<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'

const props = defineProps({
  columns: { type: Array, required: true },
  records: { type: Array, required: true },
  tableId: { type: String, required: true },
  isOrder: Boolean,
  showSkeleton: Boolean,
})

const { t } = useI18n()
const skeletonRows = Array(5).fill(null)
const rows = computed(() => (props.showSkeleton ? skeletonRows : props.records))
const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function statusText(status) {
  switch (String(status).toLowerCase()) {
    case 'success':
      return props.isOrder
        ? t('order_history_status_successfully')
        : t('transaction_history_status_successfully')
    case 'error':
    case 'cancelled':
      return props.isOrder
        ? t('order_history_status_error')
        : t('transaction_history_status_error')
    default:
      return (
        status ||
        (props.isOrder
          ? t('order_history_status_processing')
          : t('transaction_history_status_processing'))
      )
  }
}
</script>

<template>
  <tbody
    role="rowgroup"
    :class="{ 'history-skeleton': showSkeleton }"
    :aria-hidden="showSkeleton || undefined"
  >
    <tr v-for="(record, index) in rows" :key="record?.id ?? index" role="row">
      <td
        v-for="column in columns"
        :key="column.key"
        :class="'history-cell-' + column.key"
        :headers="tableId + '-' + column.key"
        role="cell"
      >
        <span class="history-cell-label" aria-hidden="true">{{
          column.label
        }}</span>
        <span v-if="showSkeleton" class="history-skeleton-bar" />
        <template v-else-if="column.key === 'id'"># {{ record.id }}</template>
        <template v-else-if="column.key === 'date'">
          {{
            record.created_at
              ? dateFormatter.format(record.created_at * 1000)
              : ''
          }}
        </template>
        <template v-else-if="column.key === 'item'">
          {{ record.title || $t('transaction_history_default_title') }}
          <span v-if="isOrder && record.count > 1">(×{{ record.count }})</span>
        </template>
        <PriceFormatter
          v-else-if="column.key === 'amount'"
          class="history-amount"
          :price="record.sum_points"
          text-classes="history-amount-value"
          currency-classes="size-3 shrink-0"
        />
        <span
          v-else
          class="history-status"
          :data-status="String(record.status).toLowerCase()"
        >
          {{ statusText(record.status) }}
        </span>
      </td>
    </tr>
  </tbody>
</template>

<style scoped>
td {
  height: 61px;
  border-bottom: 1px solid var(--bh-border);
  padding: 12px 10px;
  text-align: start;
  overflow-wrap: anywhere;
}

.history-cell-label {
  display: none;
}

.history-cell-date {
  color: var(--bh-muted);
}

.history-cell-item {
  font-weight: 600;
}

.history-amount {
  gap: 4px;
}

.history-amount :deep(.history-amount-value) {
  display: block;
  min-width: 0;
  font-size: inherit;
  font-weight: 600;
  line-height: inherit;
}

.history-status {
  display: inline-block;
  max-width: 100%;
  border-radius: 10px;
  padding: 7px 12px;
  background: rgb(255 255 255 / 8%);
  color: var(--bh-muted);
  font-size: 16px;
  font-weight: 600;
  line-height: 20px;
}

.history-status[data-status='success'] {
  background: #20303f;
  color: #7ef0bd;
}

.history-status:is([data-status='error'], [data-status='cancelled']) {
  background: #3b1e38;
  color: #ff8a96;
}

.history-skeleton-bar {
  display: block;
  width: min(72%, 120px);
  height: 12px;
  margin-block: 6px;
  border-radius: 4px;
  background: rgb(255 255 255 / 12%);
}

.history-cell-item .history-skeleton-bar {
  width: min(86%, 140px);
}

.history-cell-amount .history-skeleton-bar,
.history-cell-status .history-skeleton-bar {
  width: min(80%, 72px);
}

@container account-history (width < 560px) {
  tbody {
    display: grid;
    gap: 12px;
  }

  tr {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 12px;
    border: 1px solid var(--bh-border);
    border-radius: 12px;
    padding: 12px;
  }

  td {
    display: block;
    min-width: 0;
    height: auto;
    border: 0;
    padding: 0;
  }

  .history-cell-item {
    grid-column: 1 / -1;
  }

  .history-cell-label {
    display: block;
    margin-bottom: 2px;
    color: var(--bh-muted);
    font-size: 12px;
    font-weight: 600;
    line-height: 1.4;
  }

  .history-status {
    padding-inline: 8px;
    font-size: 14px;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .history-skeleton-bar {
    animation: history-pulse 1.5s ease-in-out infinite alternate;
  }
}

@keyframes history-pulse {
  from {
    opacity: 0.55;
  }

  to {
    opacity: 1;
  }
}
</style>
