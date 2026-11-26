<script setup>
import { ref } from 'vue'

defineProps({
  variant: { type: String, default: 'blockhaven' },
  as: { type: [String, Object], default: 'button' },
  type: { type: String, default: 'button' },
  disabled: Boolean,
})

const element = ref(null)
const variants = {
  blockhaven: 'bh-button',
  'blockhaven-accent': 'bh-button bh-button--accent',
}

defineExpose({ focus: options => element.value?.focus?.(options) })
</script>

<template>
  <component
    :is="as"
    ref="element"
    :type="as === 'button' ? type : undefined"
    :disabled="as === 'button' ? disabled : undefined"
    :class="variants[variant]"
  >
    <slot name="prefix" />
    <slot />
    <slot name="postfix" />
  </component>
</template>
