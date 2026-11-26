<script setup>
import BaseButton from '@/components/base/BaseButton.vue'

defineProps({
  categories: { type: Array, required: true },
  category: { type: String, required: true },
  categoriesError: Boolean,
})

defineEmits(['category', 'retry'])
</script>

<template>
  <nav class="categories" :aria-label="$t('product_list_categories')">
    <BaseButton
      v-for="item in categories"
      :key="item.id"
      variant="plain"
      class="category"
      :aria-pressed="String(item.id) === category"
      @click="$emit('category', item.id)"
    >
      {{ item.title }}
    </BaseButton>
  </nav>
  <p
    v-if="categoriesError"
    class="mt-3 text-sm text-[var(--bh-muted)]"
    role="status"
  >
    {{ $t('product_list_categories_error') }}
    <BaseButton
      variant="plain"
      class="min-h-11 px-2 text-[var(--bh-accent)]"
      @click="$emit('retry')"
    >
      {{ $t('product_list_retry') }}
    </BaseButton>
  </p>
</template>

<style scoped>
.categories {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 24px;
}

.category {
  min-height: 44px;
  border-radius: 12px;
  padding: 8px 18px;
  background: rgb(255 255 255 / 5%);
  color: var(--bh-link);
  font-size: 15px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.category:hover {
  background: rgb(255 255 255 / 10%);
}
.category[aria-pressed='true'] {
  background: var(--bh-accent);
  color: #2a1700;
}
</style>
