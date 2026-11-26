<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import { useCartStore } from '@/stores/commerce/cart'

const cart = useCartStore()
</script>

<template>
  <div
    v-if="cart.loadError"
    class="grid justify-items-center gap-3 p-4 text-center"
  >
    <p role="alert">{{ $t('cart_load_failed') }}</p>
    <BaseButton variant="blockhaven" @click="cart.fetchCart()">
      {{ $t('content_retry') }}
    </BaseButton>
  </div>
  <p
    v-else-if="cart.loadedCurrency === null"
    class="p-4 text-center"
    role="status"
  >
    {{ $t('cart_loading') }}
  </p>
</template>
