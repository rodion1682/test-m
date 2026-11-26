<template>
  <div ref="dropdownRef" class="w-full">
    <Dropdown
      :theme="theme"
      :shown="isOpen"
      :triggers="triggers"
      :popper-triggers="triggers"
      :placement="placement"
      :container="container"
      :auto-hide="autoHide"
      :distance="distance"
      :delay="delay"
      :no-auto-focus="true"
      :flip="true"
      :shift="true"
      class="w-full"
      @update:shown="handleShownUpdate"
      @apply-show="focusRequestedOption"
    >
      <BaseButton
        variant="plain"
        ref="triggerRef"
        type="button"
        :aria-label="triggerAriaLabel || ariaLabel || undefined"
        :aria-expanded="isOpen"
        aria-haspopup="listbox"
        :disabled="disabled"
        @keydown="handleTriggerKeydown"
        @click="toggleDropdown"
        :class="[
          twMerge(
            'group flex h-[30px] w-full items-center justify-between gap-2 rounded-[4px] p-[0_12px] text-left text-sm font-bold transition-all duration-200 focus:outline-none',
            'bg-transparent text-white/50',
            !isOpen && 'hover:bg-white/5 hover:text-white',
            isOpen && 'text-[#F06104]',
            triggerClasses,
          ),
        ]"
      >
        <div class="flex items-center gap-3">
          <slot>
            <span
              v-if="label"
              class="transition-colors"
              :class="
                isOpen
                  ? 'text-[#F06104]'
                  : 'text-secondary group-hover:text-white'
              "
            >
              {{ label }}:
            </span>
            <span :class="isOpen ? 'text-[#F06104]' : ''">
              {{ selectedOption ? selectedOption[optionLabel] : placeholder }}
            </span>
          </slot>
        </div>
        <div v-if="showArrow" class="flex items-center">
          <SvgIcon
            :icon="suffixIcon || ChevronRightIcon"
            class="h-3 w-3 transition-transform duration-200"
            :class="[
              isOpen ? '!text-[#F06104]' : 'text-accent group-hover:text-white',
            ]"
          />
        </div>
      </BaseButton>

      <template #popper>
        <div
          :class="[
            'max-w-[90vw] overflow-hidden border border-white/10 bg-[#1B2631] pb-4 shadow-[0_4px_4px_rgba(0,0,0,0.25)]',
            matchTriggerWidth
              ? 'w-[var(--v-popper-anchor-width)]'
              : 'min-w-[100px]',
            popperClass,
          ]"
        >
          <div
            ref="listRef"
            :class="['overflow-y-auto', listClass]"
            role="listbox"
            :aria-label="ariaLabel || placeholder"
            @keydown="handleListKeydown"
          >
            <BaseButton
              variant="plain"
              v-for="option in options"
              :key="option[optionValue]"
              type="button"
              role="option"
              tabindex="-1"
              :aria-selected="
                String(option[optionValue]) === String(modelValue)
              "
              @click="selectOption(option)"
              :class="[
                'flex w-full cursor-pointer items-center justify-between gap-4 whitespace-nowrap px-3 text-left text-[14px] font-medium capitalize leading-[150%] transition-colors focus:bg-[#08111A] focus:text-white focus:outline-none',
                selectedOption &&
                String(selectedOption[optionValue]) ===
                  String(option[optionValue])
                  ? 'bg-[#08111A] text-white'
                  : 'text-white/50 hover:bg-[#08111A] hover:text-white',
                itemClass,
              ]"
            >
              <span>{{ option[optionLabel] }}</span>
              <span
                v-if="option.dimensions"
                class="text-xs font-normal opacity-50"
              >
                {{ option.dimensions }}
              </span>
            </BaseButton>
          </div>
        </div>
      </template>
    </Dropdown>
  </div>
</template>

<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import { ref, computed, nextTick } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { Dropdown } from 'floating-vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { ChevronRightIcon } from '@/components/icons'
import { twMerge } from 'tailwind-merge'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: '',
  },
  options: {
    type: Array,
    default: () => [],
  },
  optionLabel: {
    type: String,
    default: 'label',
  },
  optionValue: {
    type: String,
    default: 'value',
  },
  placeholder: {
    type: String,
    default: null,
  },
  label: {
    type: String,
    required: false,
    default: '',
  },
  triggerClasses: {
    type: String,
    default: '',
  },
  suffixIcon: {
    type: [String, Object],
    default: null,
  },
  theme: {
    type: String,
    default: 'custom-dropdown-theme',
  },
  triggers: {
    type: Array,
    default: () => [],
  },
  container: { type: String, default: 'body' },
  placement: {
    type: String,
    default: 'bottom-start',
  },
  distance: {
    type: Number,
    default: 8,
  },
  autoHide: {
    type: Boolean,
    default: true,
  },
  delay: {
    type: [Number, Object],
    default: 0,
  },
  popperClass: {
    type: String,
    default: 'rounded-[10px]',
  },
  listClass: {
    type: String,
    default: 'max-h-48',
  },
  itemClass: {
    type: String,
    default: 'mt-[6px] rounded-[4px] py-[4px]',
  },
  showArrow: {
    type: Boolean,
    default: true,
  },
  matchTriggerWidth: {
    type: Boolean,
    default: false,
  },
  ariaLabel: { type: String, default: '' },
  triggerAriaLabel: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'update:shown'])

const isOpen = ref(false)
const dropdownRef = ref(null)
const triggerRef = ref(null)
const listRef = ref(null)
const requestedFocusIndex = ref(null)

const selectedOption = computed(() => {
  return props.options.find(
    option => String(option[props.optionValue]) === String(props.modelValue),
  )
})

const handleShownUpdate = value => {
  isOpen.value = value
  emit('update:shown', value)
}

const toggleDropdown = () => {
  if (!props.disabled) isOpen.value = !isOpen.value
}

const selectOption = option => {
  emit('update:modelValue', option[props.optionValue])
  isOpen.value = false
  triggerRef.value?.focus({ preventScroll: true })
}

const focusOption = async index => {
  await nextTick()
  const options = listRef.value?.querySelectorAll('[role="option"]')
  options?.[index]?.focus({ preventScroll: true })
  options?.[index]?.scrollIntoView({ block: 'nearest' })
}

const focusRequestedOption = async () => {
  if (requestedFocusIndex.value === null) return
  await focusOption(requestedFocusIndex.value)
  if (listRef.value?.contains(document.activeElement))
    requestedFocusIndex.value = null
}

const handleTriggerKeydown = event => {
  if (
    props.disabled ||
    !['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Escape'].includes(event.key)
  )
    return
  event.preventDefault()
  if (event.key === 'Escape') {
    isOpen.value = false
    return
  }
  const selectedIndex = props.options.findIndex(
    option => String(option[props.optionValue]) === String(props.modelValue),
  )
  requestedFocusIndex.value = selectedIndex >= 0 ? selectedIndex : 0
  isOpen.value = true
  focusRequestedOption()
}

const handleListKeydown = event => {
  if (event.key === 'Escape' || event.key === 'Tab') {
    if (event.key === 'Escape') event.preventDefault()
    isOpen.value = false
    triggerRef.value?.focus({ preventScroll: true })
    return
  }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  const options = [...listRef.value.querySelectorAll('[role="option"]')]
  const index = options.indexOf(document.activeElement)
  const nextIndex =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? options.length - 1
        : Math.max(
            0,
            Math.min(
              options.length - 1,
              index + (event.key === 'ArrowDown' ? 1 : -1),
            ),
          )
  focusOption(nextIndex)
}

onClickOutside(dropdownRef, () => {
  if (props.triggers.length === 0) {
    isOpen.value = false
  }
})
</script>

<style>
.v-popper--theme-custom-dropdown-theme .v-popper__arrow-container,
.v-popper--theme-custom-dropdown-theme .v-popper__arrow-outer,
.v-popper--theme-custom-dropdown-theme .v-popper__arrow-inner {
  display: none;
  visibility: hidden;
}
</style>
