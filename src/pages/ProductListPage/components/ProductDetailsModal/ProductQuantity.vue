<script setup>
import { useId } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { QuantityDecreaseIcon, QuantityIncreaseIcon } from '@/components/icons'

defineProps({ disabled: Boolean })
const quantity = defineModel({ type: [String, Number], required: true })
const inputId = useId()

function step(amount) {
  const current = Math.floor(Number(quantity.value)) || 1
  quantity.value = Math.max(1, current + amount)
}
</script>

<template>
  <div class="quantity">
    <label :for="inputId">{{ $t('product_modal_qty_label') }}</label>
    <div
      class="quantity-controls"
      :class="{ 'quantity-controls--disabled': disabled }"
    >
      <BaseButton
        variant="plain"
        :aria-label="$t('product_modal_decrease')"
        :disabled="disabled || Number(quantity) <= 1"
        @click="step(-1)"
      >
        <SvgIcon :icon="QuantityDecreaseIcon" class="size-6" inherit-color />
      </BaseButton>
      <BaseInput
        :id="inputId"
        v-model="quantity"
        type="number"
        min="1"
        step="1"
        :disabled="disabled"
        required
        input-classes="min-h-10 rounded-none border-0 bg-transparent p-0 text-center font-bold"
      />
      <BaseButton
        variant="plain"
        :aria-label="$t('product_modal_increase')"
        :disabled="disabled"
        @click="step(1)"
      >
        <SvgIcon :icon="QuantityIncreaseIcon" class="size-6" inherit-color />
      </BaseButton>
    </div>
  </div>
</template>

<style scoped>
.quantity {
  display: flex;
  align-items: center;
  gap: 12px;
}
.quantity label {
  color: var(--bh-muted);
  font-size: 14px;
  font-weight: 600;
}
.quantity-controls {
  display: grid;
  grid-template-columns: 44px 32px 44px;
  align-items: center;
  min-height: 50px;
  border: 1px solid rgb(255 255 255 / 14%);
  border-radius: 12px;
  background: var(--bh-bg);
}
.quantity-controls--disabled {
  border-color: var(--bh-border);
}

.quantity-controls--disabled button {
  opacity: 0.5;
}

.quantity-controls button {
  display: grid;
  min-height: 46px;
  place-items: center;
  border-radius: 10px;
}
.quantity-controls button:hover:not(:disabled) {
  background: rgb(255 255 255 / 8%);
}
.quantity-controls :deep(input) {
  appearance: textfield;
}
.quantity-controls :deep(input::-webkit-inner-spin-button),
.quantity-controls :deep(input::-webkit-outer-spin-button) {
  margin: 0;
  appearance: none;
}
</style>
