<script setup>
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { DialogCloseIcon } from '@/components/icons'
import BaseButton from '@/components/base/BaseButton.vue'

defineProps({
  label: { type: String, required: true },
  disabled: Boolean,
})
</script>

<template>
  <BaseButton
    variant="blockhaven"
    class="bh-dialog-close !p-0"
    type="button"
    :aria-label="label"
    :disabled="disabled"
  >
    <SvgIcon :icon="DialogCloseIcon" class="size-[18px]" inherit-color />
  </BaseButton>
</template>
