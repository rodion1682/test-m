<script setup>
import { useId } from 'vue'

defineOptions({ inheritAttrs: false })

defineProps({
  modelValue: Boolean,
  error: { type: String, default: '' },
  variant: { type: String, default: 'primary' },
  labelClasses: { type: String, default: '' },
})

defineEmits(['update:modelValue'])

const errorId = `${useId()}-error`

function describedBy(external, hasError) {
  return [external, hasError && errorId].filter(Boolean).join(' ') || undefined
}
</script>

<template>
  <div :class="$attrs.class">
    <label
      class="checkbox"
      :class="{ 'checkbox--blockhaven': variant !== 'primary' }"
    >
      <span class="checkbox-target">
        <input
          v-bind="{ ...$attrs, class: undefined }"
          class="checkbox-input"
          type="checkbox"
          :checked="modelValue"
          :aria-invalid="error ? 'true' : $attrs['aria-invalid']"
          :aria-describedby="describedBy($attrs['aria-describedby'], error)"
          @change="$emit('update:modelValue', $event.target.checked)"
        />
        <span class="checkbox-glyph" aria-hidden="true" />
      </span>
      <span v-if="$slots.default" :class="labelClasses"><slot /></span>
    </label>
    <p v-if="error" :id="errorId" class="text-xs text-error">{{ error }}</p>
  </div>
</template>

<style scoped>
.checkbox {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 40px;
  min-height: 40px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
}

.checkbox--blockhaven {
  color: var(--bh-muted);
}
.checkbox:has(.checkbox-input:disabled) {
  opacity: 0.6;
  cursor: not-allowed;
}

.checkbox-target {
  position: relative;
  display: grid;
  width: var(--checkbox-size, 18px);
  height: var(--checkbox-size, 18px);
  flex: none;
  margin-block-start: var(--checkbox-offset, 0);
}

.checkbox-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: inherit;
}

.checkbox-glyph {
  border: 1px solid #b2b2b2;
  border-radius: 4px;
  background: #fff;
  pointer-events: none;
}

.checkbox-input:checked + .checkbox-glyph {
  border-color: var(--bh-accent, #ffb547);
  background: var(--bh-accent, #ffb547);
}

.checkbox-input[aria-invalid='true'] + .checkbox-glyph {
  border-color: #ff9191;
}
.checkbox-input:focus-visible + .checkbox-glyph {
  outline: 2px solid var(--bh-accent, #ffb547);
  outline-offset: 3px;
}

@media (forced-colors: active) {
  .checkbox-glyph {
    forced-color-adjust: none;
    border-color: ButtonText;
    background: ButtonFace;
  }

  .checkbox-input:checked + .checkbox-glyph {
    border-color: Highlight;
    background: Highlight;
  }

  .checkbox-input:focus-visible + .checkbox-glyph {
    outline-color: Highlight;
  }
}
</style>
