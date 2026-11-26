<script setup>
import { computed } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { ArrowRightIcon } from '@/components/icons'

const props = defineProps({
  label: { type: String, required: true },
  page: { type: Number, required: true },
  pages: { type: Number, required: true },
})
defineEmits(['page'])

const pageNumbers = computed(() => {
  const count = Math.min(props.pages, 5)
  const first = Math.max(1, Math.min(props.page - 2, props.pages - count + 1))
  return Array.from({ length: count }, (_, index) => first + index)
})
</script>

<template>
  <nav class="pagination" :aria-label="label">
    <BaseButton
      variant="plain"
      :aria-label="$t('product_list_previous_page')"
      :disabled="page <= 1"
      @click="$emit('page', page - 1)"
    >
      <SvgIcon
        :icon="ArrowRightIcon"
        class="size-4 -scale-x-100"
        inherit-color
      />
    </BaseButton>
    <BaseButton
      v-for="number in pageNumbers"
      :key="number"
      variant="plain"
      :aria-current="number === page ? 'page' : undefined"
      @click="$emit('page', number)"
    >
      {{ number }}
    </BaseButton>
    <BaseButton
      variant="plain"
      :aria-label="$t('product_list_next_page')"
      :disabled="page >= pages"
      @click="$emit('page', page + 1)"
    >
      <SvgIcon :icon="ArrowRightIcon" class="size-4" inherit-color />
    </BaseButton>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 28px;
}

.pagination button {
  display: grid;
  width: 44px;
  min-height: 44px;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 14%);
  border-radius: 12px;
  background: rgb(255 255 255 / 5%);
  color: var(--bh-link);
}

.pagination button[aria-current] {
  background: var(--bh-accent);
  color: #2a1700;
  font-weight: 700;
}
</style>
