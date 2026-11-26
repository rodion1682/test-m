<script setup>
import { computed, ref, useAttrs, useId, useSlots } from 'vue'
import { twMerge } from 'tailwind-merge'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { EyeIcon, EyeOffIcon } from '@/components/icons'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' },
  label: { type: String, default: '' },
  error: { type: String, default: '' },
  inputClasses: { type: String, default: '' },
  labelClasses: { type: String, default: '' },
  showPasswordToggle: { type: Boolean, default: true },
  disabled: Boolean,
  id: { type: String, default: '' },
  variant: { type: String, default: 'blockhaven' },
})

defineEmits(['update:modelValue'])

const attrs = useAttrs()
const slots = useSlots()
const generatedId = useId()
const passwordVisible = ref(false)
const fieldId = computed(() => props.id || generatedId)
const errorId = computed(() => `${fieldId.value}-error`)
const togglesPassword = computed(
  () => props.type === 'password' && props.showPasswordToggle,
)
const inputClasses = computed(() =>
  twMerge(
    'block min-h-[52px] w-full min-w-0 rounded-xl border border-white/[0.11] bg-[var(--bh-bg)] px-4 py-3 text-base font-semibold leading-[1.55] text-[var(--bh-text)] placeholder:text-[var(--bh-subtle)] disabled:opacity-60',
    slots.prefix && 'pl-[36px]',
    togglesPassword.value && 'pr-[48px]',
    slots.suffix && !togglesPassword.value && 'pr-[36px]',
    props.error && 'border-error',
    props.inputClasses,
  ),
)

function describedBy() {
  return (
    [attrs['aria-describedby'], props.error && errorId.value]
      .filter(Boolean)
      .join(' ') || undefined
  )
}
</script>

<template>
  <div class="relative inline-block w-full" :class="attrs.class">
    <label
      v-if="label"
      :for="fieldId"
      :class="
        twMerge(
          'mb-2 block text-sm font-semibold leading-[1.55] text-[var(--bh-muted)]',
          labelClasses,
        )
      "
    >
      {{ label }}
    </label>
    <div class="relative">
      <div
        v-if="$slots.prefix"
        class="absolute left-4 top-1/2 z-[1] -translate-y-1/2"
      >
        <slot name="prefix" />
      </div>
      <input
        v-bind="{ ...attrs, class: undefined }"
        :id="fieldId"
        :type="togglesPassword && passwordVisible ? 'text' : type"
        :value="modelValue"
        :class="inputClasses"
        :disabled="disabled"
        :aria-invalid="error ? 'true' : attrs['aria-invalid']"
        :aria-describedby="describedBy()"
        @input="$emit('update:modelValue', $event.target.value)"
      />
      <button
        v-if="togglesPassword"
        type="button"
        class="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-[var(--bh-muted)]"
        :aria-label="
          passwordVisible
            ? $t('blockhaven_hide_password')
            : $t('blockhaven_show_password')
        "
        :aria-pressed="passwordVisible"
        :disabled="disabled"
        @click="passwordVisible = !passwordVisible"
      >
        <SvgIcon
          :icon="passwordVisible ? EyeOffIcon : EyeIcon"
          class="size-4"
          inherit-color
        />
      </button>
      <div
        v-else-if="$slots.suffix"
        class="absolute right-4 top-1/2 z-[1] -translate-y-1/2 leading-none"
      >
        <slot name="suffix" />
      </div>
    </div>
    <p v-if="error" :id="errorId" class="mt-1 text-xs text-error">
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
input:autofill {
  box-shadow: 0 0 0 1000px var(--bh-bg) inset;
  -webkit-text-fill-color: var(--bh-text);
}

input:focus-visible,
button:focus-visible {
  outline: 2px solid var(--bh-accent);
  outline-offset: 2px;
}
</style>
