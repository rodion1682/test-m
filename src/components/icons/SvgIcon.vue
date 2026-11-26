<script setup>
// Icon markup comes from the local registry in index.js.
defineProps({
  icon: { type: String, required: true },
  inheritColor: Boolean,
})
</script>

<template>
  <span
    class="inline-block"
    :class="{ 'svg-icon cursor-pointer': !inheritColor }"
    aria-hidden="true"
    v-html="icon"
  />
</template>

<style scoped>
span :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
