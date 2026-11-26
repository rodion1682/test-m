<script setup>
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { HeaderCartIcon } from '@/components/icons'
import BaseButton from '@/components/base/BaseButton.vue'
import { computed } from 'vue'
import { useCartStore } from '@/stores/commerce/cart'

defineEmits(['open'])

const cartStore = useCartStore()
const count = computed(() => cartStore.cartCount)
</script>

<template>
  <BaseButton
    variant="blockhaven"
    type="button"
    class="relative !p-0"
    :aria-label="count ? $t('blockhaven_cart_count', { count }) : $t('Cart')"
    @click="$emit('open')"
  >
    <SvgIcon :icon="HeaderCartIcon" class="size-5" inherit-color />
    <span v-if="count" class="badge" aria-hidden="true">{{
      count > 9 ? '9+' : count
    }}</span>
  </BaseButton>
</template>

<style scoped>
.badge {
  position: absolute;
  inset: -5px -5px auto auto;
  min-width: 17px;
  border-radius: 10px;
  padding: 1px 4px;
  background: var(--bh-accent);
  color: #2a1700;
  font-size: 11px;
  font-weight: 700;
}
</style>
