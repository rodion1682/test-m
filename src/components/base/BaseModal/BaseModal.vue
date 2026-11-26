<script setup>
import { onBeforeUnmount, ref, watchPostEffect } from 'vue'
import BlockHavenDialogClose from '@/components/brand/BlockHavenDialogClose.vue'

const props = defineProps({
  show: Boolean,
  closeLabel: { type: String, required: true },
  closeDisabled: Boolean,
})

const emit = defineEmits(['close'])

const dialog = ref(null)
let startedOnBackdrop = false

watchPostEffect(() => {
  const element = dialog.value
  if (!element) return
  if (props.show && !element.open) element.showModal()
  if (!props.show && element.open) element.close()
})

onBeforeUnmount(() => {
  if (dialog.value?.open) dialog.value.close()
})

function requestClose() {
  if (props.show && !props.closeDisabled) emit('close')
}

function isBackdrop(event) {
  if (event.target !== dialog.value) return false
  const { left, right, top, bottom } = dialog.value.getBoundingClientRect()
  return (
    event.clientX < left ||
    event.clientX >= right ||
    event.clientY < top ||
    event.clientY >= bottom
  )
}

function handlePointerDown(event) {
  startedOnBackdrop = event.button === 0 && isBackdrop(event)
}

function handleBackdropClick(event) {
  const shouldClose = startedOnBackdrop && isBackdrop(event)
  startedOnBackdrop = false
  if (shouldClose) requestClose()
}

function keepTabInDialog(event) {
  const element = dialog.value
  if (
    event.key !== 'Tab' ||
    event.defaultPrevented ||
    event.target.closest('dialog') !== element
  )
    return

  const controls = [
    ...element.querySelectorAll(
      'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]',
    ),
  ].filter(
    control =>
      control.tabIndex >= 0 &&
      !control.matches(':disabled') &&
      !control.closest('[inert]') &&
      control.getClientRects().length &&
      getComputedStyle(control).visibility === 'visible',
  )
  const first = controls[0]
  const last = controls.at(-1)
  if (!first) {
    event.preventDefault()
    return
  }
  if (document.activeElement !== (event.shiftKey ? first : last)) return

  event.preventDefault()
  const next = event.shiftKey ? last : first
  next.focus()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="bh-dialog"
    @cancel.prevent="requestClose"
    @pointerdown="handlePointerDown"
    @pointercancel="startedOnBackdrop = false"
    @click="handleBackdropClick"
    @keydown="keepTabInDialog"
  >
    <BlockHavenDialogClose
      v-if="show"
      :label="closeLabel"
      :disabled="closeDisabled"
      @click="requestClose"
    />
    <slot />
  </dialog>
</template>
