<script setup>
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { CheckIcon, ChevronDownIcon } from '@/components/icons'
import { useSelectListbox } from './composables/useSelectListbox'
import { useSelectFormControl } from './composables/useSelectFormControl'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  label: { type: String, required: true },
  variant: { type: String, default: 'blockhaven' },
  modelValue: { type: [String, Number], default: '' },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '' },
  optionLabel: { type: String, default: 'label' },
  optionValue: { type: String, default: 'value' },
  name: { type: String, default: '' },
  autocomplete: { type: String, default: '' },
  required: Boolean,
  showLabel: Boolean,
  disabled: Boolean,
})

const emit = defineEmits(['update:modelValue', 'invalid'])

const {
  id,
  listboxId,
  valueId,
  root,
  listbox,
  options,
  selected,
  inactive,
  expanded,
  active,
  displayValue,
  optionId,
  handleKeydown,
  handleTriggerClick,
  confirm,
} = useSelectListbox(props, value => emit('update:modelValue', value))

const { trigger, formValue, invalid, handleInvalid, handleAutofill } =
  useSelectFormControl(props, { options, selected }, emit)

function describedBy(external) {
  return (
    [external, displayValue.value && valueId].filter(Boolean).join(' ') ||
    undefined
  )
}
</script>

<template>
  <div ref="root" class="base-select">
    <label v-if="showLabel" class="select-label" :for="$attrs.id || id">{{
      label
    }}</label>
    <button
      v-bind="$attrs"
      :id="$attrs.id || id"
      ref="trigger"
      type="button"
      role="combobox"
      class="select-trigger"
      :class="{ 'select-trigger--field': showLabel }"
      :disabled="disabled || (!required && inactive)"
      :aria-disabled="inactive ? 'true' : undefined"
      :aria-required="required || $attrs['aria-required']"
      :aria-invalid="invalid ? 'true' : $attrs['aria-invalid']"
      :aria-label="label"
      :aria-describedby="describedBy($attrs['aria-describedby'])"
      :aria-expanded="expanded"
      :aria-controls="listboxId"
      :aria-activedescendant="expanded && active ? optionId(active) : undefined"
      @click="handleTriggerClick"
      @keydown="handleKeydown"
      @blur="confirm()"
    >
      <SvgIcon
        v-if="selected?.icon"
        :icon="selected.icon"
        class="option-icon"
        inherit-color
      />
      <span :id="valueId" class="option-label">{{
        displayValue || label
      }}</span>
      <SvgIcon :icon="ChevronDownIcon" class="select-chevron" inherit-color />
    </button>

    <input
      v-if="name || required"
      class="select-form-value"
      :type="required ? 'text' : 'hidden'"
      :name="name || undefined"
      :value="formValue"
      :form="$attrs.form"
      :autocomplete="autocomplete || 'off'"
      :required="required"
      :disabled="disabled"
      aria-hidden="true"
      tabindex="-1"
      @input="handleAutofill"
      @invalid.prevent="handleInvalid"
    />

    <ul
      v-show="expanded"
      :id="listboxId"
      ref="listbox"
      class="select-options"
      role="listbox"
      :aria-label="label"
    >
      <li
        v-for="option in options"
        :id="optionId(option)"
        :key="option.value"
        class="select-option"
        :class="{ 'is-active': active?.value === option.value }"
        role="option"
        :aria-selected="option.value === modelValue"
        :aria-disabled="option.disabled || undefined"
        @mousedown.prevent
        @click="option.disabled || confirm(option)"
      >
        <SvgIcon
          v-if="option.icon"
          :icon="option.icon"
          class="option-icon"
          inherit-color
        />
        <span class="option-label">{{ option.label }}</span>
        <SvgIcon
          v-if="option.value === modelValue"
          :icon="CheckIcon"
          class="selection-icon"
          inherit-color
        />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.base-select {
  position: relative;
  min-width: 0;
}

.select-trigger,
.select-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  text-align: start;
}

.select-trigger {
  width: 100%;
  min-height: 48px;
  border: 1px solid rgb(255 255 255 / 14%);
  border-radius: 12px;
  background: var(--bh-panel);
  color: var(--bh-text);
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
}

.select-trigger:not(:disabled, [aria-disabled='true']):hover,
.select-trigger[aria-expanded='true'] {
  border-color: var(--bh-violet);
}

.select-trigger:focus-visible {
  outline: 2px solid var(--bh-accent);
  outline-offset: 2px;
}

.select-trigger:is(:disabled, [aria-disabled='true']),
.select-option[aria-disabled='true'] {
  color: var(--bh-muted);
  cursor: not-allowed;
}

.option-label {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.option-icon,
.selection-icon {
  width: 16px;
  height: 16px;
  flex: none;
  color: var(--bh-accent);
}

.select-chevron {
  width: 12px;
  height: 12px;
  flex: none;
  color: var(--bh-muted);
}

.select-trigger[aria-expanded='true'] .select-chevron {
  transform: rotate(180deg);
}

.select-options {
  position: absolute;
  z-index: 10;
  inset-inline: 0;
  top: calc(100% + 6px);
  max-height: 240px;
  margin: 0;
  padding: 4px;
  overflow-y: auto;
  list-style: none;
  border: 1px solid rgb(157 131 255 / 45%);
  border-radius: 12px;
  background: var(--bh-panel);
  box-shadow: 0 8px 20px rgb(0 0 0 / 35%);
  color: var(--bh-text);
}

.select-option {
  min-height: 44px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  cursor: pointer;
}

.select-option[aria-selected='true'] {
  color: var(--bh-accent);
}

.select-option.is-active {
  outline: 2px solid var(--bh-violet);
  outline-offset: -2px;
}

@media (hover: hover) {
  .select-option:not([aria-disabled='true']):hover {
    background: rgb(157 131 255 / 14%);
  }
}

@media (forced-colors: active) {
  .select-option.is-active {
    outline-color: Highlight;
  }

  .select-option[aria-disabled='true'] {
    color: GrayText;
  }
}

.select-label {
  display: block;
  margin-bottom: 8px;
  color: var(--bh-muted);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.55;
}

.select-trigger--field {
  min-height: 52px;
  border-color: rgb(255 255 255 / 12%);
  padding-inline: 16px;
  background: var(--bh-bg);
}

.select-trigger.select-trigger--field[aria-invalid='true'] {
  border-color: #f08a8a;
}

.select-form-value {
  position: absolute;
  inset: 0 auto auto 0;
  width: 1px;
  height: 1px;
  clip-path: inset(50%);
  opacity: 0;
  pointer-events: none;
}
</style>
