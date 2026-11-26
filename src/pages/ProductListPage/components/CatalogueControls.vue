<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect/BaseSelect.vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import {
  SearchIcon,
  SortAscendingIcon,
  SortDescendingIcon,
  StarIcon,
} from '@/components/icons'

defineProps({
  search: { type: String, required: true },
  sort: { type: String, required: true },
})

defineEmits(['search', 'sort'])

const { t } = useI18n()
const sortOptions = computed(() => [
  {
    value: 'asc',
    label: t('product_list_sort_price_ascending'),
    icon: SortAscendingIcon,
  },
  {
    value: 'desc',
    label: t('product_list_sort_price_descending'),
    icon: SortDescendingIcon,
  },
  { value: 'rating', label: t('product_list_sort_by_rating'), icon: StarIcon },
])
</script>

<template>
  <div class="store-toolbar">
    <h1>{{ $t('Store') }}</h1>
    <div class="store-filters">
      <BaseInput
        type="search"
        variant="blockhaven"
        input-classes="min-h-[48px] bg-[var(--bh-panel)] text-[15px] font-normal"
        :model-value="search"
        :placeholder="$t('product_list_search_items')"
        :aria-label="$t('product_list_search_items')"
        @update:model-value="$emit('search', $event)"
      >
        <template #prefix>
          <SvgIcon
            :icon="SearchIcon"
            class="size-4 text-[var(--bh-subtle)]"
            inherit-color
          />
        </template>
      </BaseInput>
      <BaseSelect
        variant="blockhaven"
        :model-value="sort"
        :label="$t('product_list_sort_label')"
        :options="sortOptions"
        @update:model-value="$emit('sort', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
.store-toolbar,
.store-filters {
  display: grid;
  gap: 12px;
}

.store-toolbar h1 {
  font-size: 40px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.04em;
}

@media (min-width: 960px) {
  .store-toolbar {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }

  .store-toolbar h1 {
    font-size: 60px;
  }
  .store-filters {
    grid-template-columns: 320px 213px;
    gap: 10px;
  }
}
</style>
