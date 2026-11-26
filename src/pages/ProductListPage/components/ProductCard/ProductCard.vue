<script setup>
import { computed } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'
import CatalogueCartButton from '../CatalogueCartButton.vue'
import ProductArtwork from './ProductArtwork.vue'

const props = defineProps({
  product: { type: Object, required: true },
  cartActionPending: Boolean,
  inCart: Boolean,
})
const emit = defineEmits(['click', 'cart-action'])

const name = computed(() => props.product.name || props.product.title)
</script>

<template>
  <article
    class="product-card relative flex min-w-0 flex-col gap-3 rounded-[22px] border p-4"
  >
    <ProductArtwork :product="product" />

    <div class="min-w-0">
      <h3 class="text-base font-semibold leading-[1.3]">
        <BaseButton
          variant="plain"
          class="details-trigger text-start"
          @click="emit('click')"
        >
          {{ name }}
        </BaseButton>
      </h3>
      <p
        class="mt-1 line-clamp-2 min-h-[19px] text-[13px] leading-[1.45] text-[var(--bh-subtle)]"
      >
        {{ product.description }}
      </p>
    </div>

    <div
      class="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2"
    >
      <PriceFormatter
        :price="product.price"
        class="gap-1"
        currency-classes="size-4"
        text-classes="text-xl font-bold leading-[1.55] tracking-[-0.02em]"
      />
      <CatalogueCartButton
        class="buy-button"
        :in-cart="inCart"
        :disabled="cartActionPending"
        compact
        @click="emit('cart-action')"
      />
    </div>
  </article>
</template>

<style scoped>
.product-card {
  border-color: rgb(255 255 255 / 7%);
  background: var(--bh-panel);
  color: var(--bh-text);
  overflow-wrap: anywhere;
}

.details-trigger::after {
  position: absolute;
  inset: 0;
  border-radius: 22px;
  content: '';
}
.details-trigger:focus-visible {
  outline: none;
}
.details-trigger:focus-visible::after,
.buy-button:focus-visible {
  outline: 2px solid var(--bh-accent);
  outline-offset: 3px;
}

.buy-button {
  position: relative;
  z-index: 1;
  min-width: 113px;
  min-height: 42px;
  border-radius: 11px;
  padding-inline: 16px;
  font-size: 14px;
  line-height: 1.2;
}

.buy-button:disabled {
  opacity: 0.6;
}
</style>
