<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import { productsPerPage } from '../composables/useProductCatalogue'
import ProductCard from './ProductCard/ProductCard.vue'

defineProps({
  items: { type: Array, required: true },
  loading: Boolean,
  cartActionPending: Boolean,
  getCartQuantity: { type: Function, required: true },
  error: Boolean,
})
defineEmits(['open', 'cart-action', 'retry'])
</script>

<template>
  <div
    v-if="loading"
    class="catalog-grid"
    :aria-label="$t('product_list_loading')"
  >
    <span class="sr-only" role="status">{{ $t('product_list_loading') }}</span>
    <div
      v-for="card in productsPerPage"
      :key="card"
      class="card-placeholder"
      aria-hidden="true"
    >
      <div class="placeholder-art" />
      <div class="placeholder-copy">
        <div class="placeholder-line" />
        <div class="placeholder-line short" />
      </div>
      <div class="placeholder-actions" />
    </div>
  </div>
  <div v-else-if="error" class="catalog-message">
    <p role="alert">{{ $t('product_list_load_error') }}</p>
    <BaseButton variant="blockhaven" @click="$emit('retry')">{{
      $t('product_list_retry')
    }}</BaseButton>
  </div>
  <p v-else-if="!items.length" class="catalog-message" role="status">
    {{ $t('product_list_no_products') }}
  </p>
  <div v-else class="catalog-grid">
    <ProductCard
      v-for="item in items"
      :key="item.id"
      :product="item"
      :cart-action-pending="cartActionPending"
      :in-cart="getCartQuantity(item) > 0"
      @click="$emit('open', item)"
      @cart-action="$emit('cart-action', item)"
    />
  </div>
</template>

<style scoped>
.catalog-grid {
  display: grid;
  gap: 16px;
}

.card-placeholder {
  display: grid;
  grid-template-rows: auto 44px 42px;
  gap: 12px;
  border: 1px solid var(--bh-border);
  border-radius: 22px;
  padding: 16px;
  background: var(--bh-panel);
}

.placeholder-art,
.placeholder-line,
.placeholder-actions {
  border-radius: 8px;
  background: rgb(255 255 255 / 8%);
}

.placeholder-art {
  aspect-ratio: 1;
  border-radius: 16px;
}

.placeholder-copy {
  display: grid;
  gap: 4px;
}
.placeholder-line {
  width: 65%;
}
.placeholder-line.short {
  width: 45%;
}
.placeholder-actions {
  width: 112px;
  justify-self: end;
}

.catalog-message {
  display: grid;
  min-height: 220px;
  align-content: center;
  justify-items: center;
  gap: 16px;
  border: 1px solid var(--bh-border);
  border-radius: 22px;
  padding: 24px;
  background: var(--bh-panel);
  color: var(--bh-muted);
  text-align: center;
}

@media (max-width: 600px) {
  .catalog-grid {
    gap: 4px;
    margin-left: -16px;
    margin-right: -16px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 600px) {
  .catalog-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .catalog-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1280px) {
  .catalog-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
