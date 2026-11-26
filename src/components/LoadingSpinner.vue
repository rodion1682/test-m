<template>
  <div :class="containerClasses">
    <div :class="spinnerClasses"></div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { twMerge } from 'tailwind-merge'

const props = defineProps({
  class: {
    type: String,
    default: '',
  },
  containerClass: {
    type: String,
    default: 'flex items-center justify-center',
  },
})

const defaultSpinnerClasses =
  'animate-spin rounded-full border-b-4 border-t-4 border-accent border-t-transparent h-16 w-16'

const spinnerClasses = computed(() =>
  twMerge(defaultSpinnerClasses, props.class),
)
const containerClasses = computed(() => twMerge(props.containerClass))
</script>

<style scoped></style>
