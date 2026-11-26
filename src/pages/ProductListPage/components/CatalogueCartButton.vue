<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { TrashIcon } from '@/components/icons'

defineProps({
  inCart: Boolean,
  compact: Boolean,
})
</script>

<template>
  <BaseButton
    :variant="inCart ? 'blockhaven' : 'blockhaven-accent'"
    :class="{ 'cart-action--remove': inCart }"
    :aria-label="inCart ? $t('product_list_remove_from_cart') : undefined"
  >
    <template v-if="inCart">
      <SvgIcon :icon="TrashIcon" class="size-4 shrink-0" inherit-color />
      {{
        compact
          ? $t('product_list_remove')
          : $t('product_list_remove_from_cart')
      }}
    </template>
    <template v-else>{{ $t('product_list_add_to_cart') }}</template>
  </BaseButton>
</template>

<style scoped>
.cart-action--remove {
  gap: 6px;
  border-color: #bc6681;
  background: #361d32;
  color: #ffd1da;
}

.cart-action--remove:hover:not(:disabled) {
  background: #4f2841;
}
</style>
