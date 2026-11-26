<script setup>
import { ref, useId } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { GenerateImageIcon } from '@/components/icons'

defineProps({
  fileName: { type: String, default: '' },
  error: { type: String, default: '' },
  disabled: Boolean,
})
const emit = defineEmits(['select', 'remove'])

const hintId = useId()
const picker = ref(null)
const chooseButton = ref(null)

function handleChoose() {
  picker.value?.click()
}

function handleSelect(event) {
  const input = event.currentTarget
  const file = input.files?.[0]
  if (file) emit('select', file)
  input.value = ''
}

function handleRemove() {
  emit('remove')
  chooseButton.value?.focus()
}
</script>

<template>
  <fieldset class="attachment">
    <legend>{{ $t('contact_us_modal_attachment_label') }}</legend>
    <p :id="hintId" class="attachment-hint">
      {{ $t('contact_us_modal_attachment_hint') }}
    </p>
    <input
      ref="picker"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      hidden
      :disabled="disabled"
      @change="handleSelect"
    />
    <div class="attachment-actions">
      <BaseButton
        ref="chooseButton"
        class="attachment-button"
        :aria-describedby="hintId"
        :disabled="disabled"
        @click="handleChoose"
      >
        <SvgIcon
          :icon="GenerateImageIcon"
          class="size-4 shrink-0"
          inherit-color
        />
        {{ $t('contact_us_modal_attachment_button') }}
      </BaseButton>
      <BaseButton
        v-if="fileName"
        class="attachment-button"
        :disabled="disabled"
        @click="handleRemove"
      >
        {{ $t('contact_us_modal_attachment_remove') }}
      </BaseButton>
    </div>
    <p
      role="status"
      class="attachment-status"
      :class="{ 'text-red-300': error }"
    >
      {{ error || fileName || $t('contact_us_modal_attachment_empty') }}
    </p>
  </fieldset>
</template>

<style scoped>
.attachment {
  display: grid;
  min-width: 0;
  gap: 6px;
  color: var(--bh-muted);
  font-size: 14px;
}

.attachment legend {
  padding: 0;
  font-weight: 600;
}

.attachment-hint,
.attachment-status {
  font-size: 13px;
  overflow-wrap: anywhere;
}

.attachment-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.attachment-button {
  min-height: 44px;
  max-width: 100%;
  padding-inline: 12px;
  overflow-wrap: anywhere;
}

.attachment-button:focus-visible {
  outline: 2px solid var(--bh-accent);
  outline-offset: 2px;
}
</style>
