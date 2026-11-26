<script setup>
import { ref, useId, watch } from 'vue'
import BaseModal from '@/components/base/BaseModal/BaseModal.vue'
import ProductArtwork from '../ProductCard/ProductArtwork.vue'
import PackContents from './PackContents.vue'
import ProductPurchase from './ProductPurchase.vue'

const props = defineProps({
  product: { type: Object, default: null },
  category: { type: String, required: true },
  isPacksCategory: Boolean,
  cartActionPending: Boolean,
  cartQuantity: { type: Number, default: 0 },
})

const emit = defineEmits(['close', 'cart-action'])

const quantity = ref(1)
const titleId = useId()
const descriptionId = useId()

watch([() => props.product?.id, () => props.isPacksCategory], () => {
  quantity.value = 1
})

function handleCartAction() {
  if (!props.cartActionPending) emit('cart-action', Number(quantity.value))
}
</script>

<template>
  <BaseModal
    class="product-dialog"
    :aria-labelledby="titleId"
    :aria-describedby="product?.description ? descriptionId : undefined"
    :show="Boolean(product)"
    :close-label="$t('product_list_close_details')"
    @close="$emit('close')"
  >
    <form
      v-if="product"
      class="details"
      :class="{ 'details--pack': isPacksCategory }"
      @submit.prevent="handleCartAction"
    >
      <ProductArtwork :product="product" details />
      <div class="details-copy">
        <div class="details-summary">
          <p class="category">{{ category }}</p>
          <h2 :id="titleId">{{ product.name }}</h2>
          <p v-if="product.description" :id="descriptionId" class="description">
            {{ product.description }}
          </p>
          <PackContents
            v-if="isPacksCategory && product.items?.length"
            :items="product.items"
          />
        </div>
        <ProductPurchase
          v-model="quantity"
          :price="product.price"
          :cart-quantity="cartQuantity"
          :disabled="cartActionPending"
        />
      </div>
    </form>
  </BaseModal>
</template>

<style scoped>
.product-dialog {
  width: min(100% - 24px, 960px);
  border-color: rgb(255 255 255 / 10%);
  border-radius: 28px;
  box-shadow: 0 40px 120px rgb(0 0 0 / 60%);
}
.product-dialog::backdrop {
  background: rgb(7 6 14 / 78%);
  backdrop-filter: blur(8px);
}
.product-dialog :deep(.bh-dialog-close) {
  inset: 16px 16px auto auto;
  min-height: 44px;
  border-radius: 10px;
  box-shadow: none;
}

.details {
  display: grid;
  gap: 20px;
  padding: 16px;
}
.details--pack {
  --details-art-height: 308px;
}
.details-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding-bottom: 4px;
  overflow-wrap: anywhere;
}
.details-summary {
  display: grid;
  gap: 12px;
}

.details-copy h2 {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.045em;
}
.category {
  color: var(--bh-subtle);
  font-size: 14px;
  font-weight: 600;
}
.description {
  color: var(--bh-muted);
  line-height: 1.6875;
}
@media (min-width: 800px) {
  .product-dialog :deep(.bh-dialog-close) {
    min-width: 40px;
    min-height: 40px;
  }
  .details {
    grid-template-columns: minmax(0, 400fr) minmax(0, 470fr);
    gap: 32px;
    padding: 28px;
  }
  .details-copy {
    padding-block-start: 12px;
    padding-inline-end: 8px;
  }
  .details-summary {
    gap: 16px;
  }
  .details-copy h2 {
    padding-inline-end: 28px;
    font-size: 34px;
  }
}
</style>
