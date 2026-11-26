<script setup>
import CatalogueCartButton from '../CatalogueCartButton.vue'
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'
import ProductQuantity from './ProductQuantity.vue'

defineProps({
  price: { type: [Number, String], default: null },
  cartQuantity: { type: Number, default: 0 },
  disabled: Boolean,
})
const quantity = defineModel({ type: [String, Number], required: true })
</script>

<template>
  <div class="purchase">
    <div class="purchase-row">
      <ProductQuantity
        :model-value="cartQuantity || quantity"
        :disabled="cartQuantity > 0 || disabled"
        @update:model-value="quantity = $event"
      />
      <PriceFormatter
        :price="price"
        class="details-price"
        text-classes="[font-size:inherit] font-bold leading-none"
      />
    </div>
    <CatalogueCartButton
      class="purchase-button"
      type="submit"
      :in-cart="cartQuantity > 0"
      :disabled="disabled"
    />
  </div>
</template>

<style scoped>
.purchase {
  display: grid;
  gap: 16px;
  margin-top: auto;
  padding-top: 16px;
}
.purchase-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}
.details-price {
  margin-inline-start: auto;
  font-size: 24px;
  letter-spacing: -0.02em;
}
.purchase-button {
  min-height: 56px;
  border-radius: 14px;
  font-size: 17px;
}

@media (min-width: 800px) {
  .purchase-row {
    min-height: 58px;
    align-items: end;
  }
  .details-price {
    align-self: center;
    font-size: 30px;
  }
}
</style>
