import { computed, nextTick, ref, useId, watch } from 'vue'
import { useEventListener } from '@vueuse/core'
import { useSelectKeyboard } from './useSelectKeyboard'

export function useSelectListbox(props, select) {
  const id = useId()
  const listboxId = `${id}-listbox`
  const valueId = `${id}-value`
  const root = ref(null)
  const listbox = ref(null)
  const expanded = ref(false)
  const activeValue = ref()
  const options = computed(() =>
    props.options.map(option => ({
      value: option[props.optionValue],
      label: option[props.optionLabel],
      icon: option.icon,
      disabled: option.disabled,
    })),
  )
  const selected = computed(() =>
    options.value.find(option => option.value === props.modelValue),
  )
  const enabled = computed(() =>
    options.value.filter(option => !option.disabled),
  )
  const inactive = computed(() => props.disabled || !enabled.value.length)
  const active = computed(() =>
    enabled.value.find(option => option.value === activeValue.value),
  )
  const displayValue = computed(
    () => selected.value?.label || props.placeholder,
  )
  const { handleKeydown, resetTypeahead } = useSelectKeyboard({
    expanded,
    enabled,
    active,
    open,
    close,
    confirm,
    activate,
  })

  watch([enabled, inactive], () => {
    if (inactive.value) close()
    else if (expanded.value && !active.value) activate(enabled.value[0])
  })

  watch(
    () => props.modelValue,
    () => {
      if (expanded.value)
        activate(
          selected.value && !selected.value.disabled
            ? selected.value
            : enabled.value[0],
        )
    },
  )

  useEventListener(
    'click',
    event => {
      if (expanded.value && !event.composedPath().includes(root.value))
        confirm()
    },
    { capture: true, passive: true },
  )

  function optionId(option) {
    return `${listboxId}-${typeof option.value}-${encodeURIComponent(option.value)}`
  }

  function activate(option) {
    activeValue.value = option?.value
    nextTick(() => {
      if (!expanded.value || !active.value) return
      const element = listbox.value?.ownerDocument.getElementById(
        optionId(active.value),
      )
      if (listbox.value?.contains(element))
        element.scrollIntoView?.({ block: 'nearest' })
    })
  }

  function open() {
    if (inactive.value || expanded.value) return
    expanded.value = true
    const current = selected.value
    activate(current && !current.disabled ? current : enabled.value[0])
  }

  function close() {
    expanded.value = false
    activeValue.value = undefined
    resetTypeahead()
  }

  function confirm(option = active.value) {
    if (!expanded.value) return
    close()
    if (
      !inactive.value &&
      option &&
      !option.disabled &&
      option.value !== props.modelValue
    ) {
      select(option.value)
    }
  }

  function handleTriggerClick(event) {
    if (expanded.value) {
      close()
      return
    }

    event.currentTarget.focus({ preventScroll: true })
    open()
  }

  return {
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
  }
}
