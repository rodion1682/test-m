<script setup>
import PriceFormatter from '@/components/commerce/PriceFormatter.vue'
import CartLoadStatus from '@/components/cart/CartLoadStatus.vue'
import { useCartStore } from '@/stores/commerce/cart'

defineProps({ items: { type: Array, required: true } })

const cart = useCartStore()
const staticDomain = (import.meta.env.VITE_STATIC_DOMAIN || '').replace(
  /\/$/,
  '',
)

function getImageUrl(path) {
  if (!staticDomain || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(path)) return path
  return staticDomain + '/' + path.replace(/^\//, '')
}
</script>

<template>
  <section class="checkout-panel">
    <CartLoadStatus
      v-if="cart.loadError || (cart.loadedCurrency === null && !items.length)"
    />
    <p v-else-if="!items.length" class="empty" role="status">
      {{ $t('cart_drawer_empty') }}
    </p>
    <table v-else class="items">
      <caption class="sr-only">
        {{
          $t('blockhaven_cart_title')
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col">{{ $t('checkout_item_column') }}</th>
          <th scope="col" class="quantity">
            {{ $t('checkout_quantity_column') }}
          </th>
          <th scope="col" class="price">{{ $t('checkout_price_column') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.cartId">
          <th scope="row">
            <div class="item">
              <div class="art" aria-hidden="true">
                <img
                  v-if="item.image_url"
                  :src="getImageUrl(item.image_url)"
                  alt=""
                  width="40"
                  height="40"
                />
              </div>
              <div>
                <p class="item-name">{{ item.name }}</p>
                <div class="unit-price">
                  <PriceFormatter
                    :price="item.price"
                    class="gap-1"
                    currency-classes="size-3"
                    text-classes="text-[13px] font-normal"
                  />
                  {{ $t('blockhaven_cart_each') }}
                </div>
              </div>
            </div>
          </th>
          <td class="quantity amount">{{ item.quantity }}×</td>
          <td class="price amount">
            <PriceFormatter
              :price="item.price * item.quantity"
              class="justify-end"
              currency-classes="size-4"
              text-classes="text-base"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.items {
  width: 100%;
  table-layout: fixed;
}
.items th {
  text-align: start;
}
.items thead th {
  border-bottom: 1px solid var(--bh-border);
  padding-bottom: 12px;
  color: var(--bh-subtle);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.items tbody tr + tr {
  border-top: 1px solid var(--bh-border);
}
.items tbody :is(th, td) {
  padding-block: 14px;
}
.items :is(th, td).quantity {
  width: 35px;
  text-align: center;
}
.items :is(th, td).price {
  width: 77px;
  text-align: end;
}

.item {
  display: flex;
  align-items: center;
  gap: 9px;
}
.art {
  display: grid;
  width: 36px;
  height: 36px;
  flex: none;
  place-items: center;
  border-radius: 11px;
  background: radial-gradient(ellipse, rgb(132 92 255 / 35%), transparent 75%),
    #1e1a3b;
}
.art img {
  width: 70%;
  height: 70%;
  object-fit: contain;
}
.item-name {
  font-size: 15px;
  font-weight: 700;
  overflow-wrap: anywhere;
}
.unit-price {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  color: var(--bh-subtle);
  --bh-price-color: var(--bh-subtle);
  font-size: 13px;
  font-weight: 400;
}
.unit-price :deep(img) {
  filter: grayscale(1);
}
.amount {
  font-size: 16px;
  font-weight: 600;
}
.empty {
  color: var(--bh-muted);
}

@media (min-width: 620px) {
  .items :is(th, td).quantity {
    width: 80px;
  }
  .items :is(th, td).price {
    width: 110px;
  }
  .item {
    gap: 14px;
  }
  .art {
    width: 56px;
    height: 56px;
    border-radius: 12px;
  }
}
</style>
