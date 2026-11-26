<script setup>
import SvgIcon from '@/components/icons/SvgIcon.vue'
import {
  DialogCloseIcon,
  QuantityDecreaseIcon,
  QuantityIncreaseIcon,
} from '@/components/icons'
import BaseButton from '@/components/base/BaseButton.vue'
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'

defineProps({
  item: { type: Object, required: true },
  loading: Boolean,
})
defineEmits(['quantity'])

const assetBase = import.meta.env.VITE_STATIC_DOMAIN || ''
</script>

<template>
  <li class="cart-line">
    <div class="cart-art" aria-hidden="true">
      <img
        v-if="item.image_url"
        :src="
          item.image_url.startsWith('/')
            ? assetBase + item.image_url
            : item.image_url
        "
        alt=""
        width="42"
        height="42"
      />
    </div>
    <div class="line-title">
      <p>{{ item.name }}</p>
      <div class="unit-price">
        <PriceFormatter
          :price="item.price"
          class="gap-1"
          currency-classes="size-3"
          text-classes="text-[13px] font-medium"
        />
        {{ $t('blockhaven_cart_each') }}
      </div>
    </div>

    <div class="quantity">
      <BaseButton
        variant="plain"
        type="button"
        :aria-label="$t('blockhaven_cart_decrease', { name: item.name })"
        :disabled="loading || item.quantity <= 1"
        @click="$emit('quantity', Number(item.quantity) - 1)"
      >
        <SvgIcon :icon="QuantityDecreaseIcon" class="size-4" inherit-color />
      </BaseButton>
      <output :aria-label="$t('blockhaven_cart_quantity')">{{
        item.quantity
      }}</output>
      <BaseButton
        variant="plain"
        type="button"
        :aria-label="$t('blockhaven_cart_increase', { name: item.name })"
        :disabled="loading"
        @click="$emit('quantity', Number(item.quantity) + 1)"
      >
        <SvgIcon :icon="QuantityIncreaseIcon" class="size-4" inherit-color />
      </BaseButton>
    </div>

    <PriceFormatter
      :price="item.price * item.quantity"
      currency-classes="size-4"
      text-classes="text-base"
    />
    <BaseButton
      variant="plain"
      class="remove"
      type="button"
      :aria-label="$t('blockhaven_cart_remove', { name: item.name })"
      :disabled="loading"
      @click="$emit('quantity', 0)"
    >
      <SvgIcon :icon="DialogCloseIcon" class="size-4" inherit-color />
    </BaseButton>
  </li>
</template>

<style scoped>
.cart-line {
  display: flex;
  min-height: 80px;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 12px;
  border: 1px solid var(--bh-border);
  border-radius: 15px;
  padding: 10px 12px;
  background: var(--bh-bg);
}
.cart-art {
  display: grid;
  width: 60px;
  height: 60px;
  flex: none;
  place-items: center;
  border-radius: 12px;
  background: #1e1a3b;
}

.cart-art img {
  object-fit: contain;
}
.line-title {
  flex: 1 1 120px;
  min-width: 0;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.unit-price {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--bh-subtle);
  --bh-price-color: var(--bh-subtle);
  font-size: 13px;
}

.unit-price :deep(img) {
  filter: grayscale(1);
}

.quantity {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--bh-border);
  border-radius: 10px;
}
.quantity output {
  min-width: 20px;
  text-align: center;
}

.quantity button,
.remove {
  display: grid;
  min-width: 40px;
  min-height: 40px;
  place-items: center;
  border-radius: 9px;
  font-size: 20px;
}

.remove {
  background: rgb(255 255 255 / 5%);
}

.quantity button:hover,
.remove:hover {
  background: rgb(255 255 255 / 9%);
}

@media (max-width: 440px) {
  .line-title {
    flex-basis: 100px;
  }
  .quantity {
    margin-inline-end: auto;
  }
}
</style>
