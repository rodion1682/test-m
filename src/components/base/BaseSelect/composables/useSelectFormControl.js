import { computed, ref } from 'vue'

export function useSelectFormControl(props, { options, selected }, emit) {
  const trigger = ref(null)
  const checkedValidity = ref(false)

  const formValue = computed(() =>
    props.required && selected.value?.disabled
      ? ''
      : (selected.value?.value ?? ''),
  )
  const invalid = computed(
    () => checkedValidity.value && props.required && formValue.value === '',
  )

  function handleInvalid(event) {
    checkedValidity.value = true
    emit('invalid', event)

    // The native input participates in form validation while the combobox owns focus.
    const input = event.currentTarget
    const controls = Array.from(input.form?.elements || [input])
    const firstInvalid = controls.find(
      control => control.willValidate && !control.validity.valid,
    )
    if (firstInvalid === input) trigger.value?.focus()
  }

  function handleAutofill(event) {
    const input = event.currentTarget
    const option = options.value.find(
      choice =>
        !choice.disabled &&
        (String(choice.value) === input.value || choice.label === input.value),
    )
    if (option) emit('update:modelValue', option.value)
    else input.value = formValue.value
  }

  return { trigger, formValue, invalid, handleInvalid, handleAutofill }
}
