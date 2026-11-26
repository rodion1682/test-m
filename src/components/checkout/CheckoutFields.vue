<script setup>
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect/BaseSelect.vue'

defineProps({
  form: { type: Object, required: true },
  errors: { type: Object, required: true },
  countries: { type: Array, required: true },
  emailDisabled: Boolean,
})

const emit = defineEmits(['input', 'blur'])

const { t } = useI18n()
const headingId = useId()
const countryErrorId = useId()
const fields = computed(() => [
  {
    key: 'firstName',
    label: t('Name'),
    hint: t('Enter your name'),
    autocomplete: 'given-name',
  },
  {
    key: 'lastName',
    label: t('Surname'),
    hint: t('Enter your surname'),
    autocomplete: 'family-name',
  },
  {
    key: 'email',
    label: t('Email'),
    hint: t('Enter your email'),
    autocomplete: 'email',
    type: 'email',
  },
  {
    key: 'phone',
    name: 'phone',
    label: t('Phone'),
    hint: '+37120000000',
    type: 'tel',
    autocomplete: 'tel',
  },
  { key: 'country', label: t('Country') },
  { key: 'city', label: t('City'), autocomplete: 'address-level2' },
  { key: 'zipCode', label: t('Zip Code'), autocomplete: 'postal-code' },
  { key: 'address', label: t('Address'), autocomplete: 'street-address' },
])
</script>

<template>
  <section class="checkout-panel" :aria-labelledby="headingId">
    <h2 :id="headingId" class="checkout-panel-title">
      {{ $t('Payment details') }}
    </h2>
    <div class="field-grid">
      <template v-for="field in fields" :key="field.key">
        <div v-if="field.key === 'country'" class="checkout-country">
          <BaseSelect
            name="country"
            autocomplete="country"
            show-label
            required
            :model-value="form.country"
            :options="countries"
            :label="field.label"
            :aria-invalid="!!errors.country"
            :aria-errormessage="errors.country ? countryErrorId : undefined"
            @update:model-value="emit('input', 'country', $event)"
            @blur="emit('blur', 'country')"
          />
          <p v-if="errors.country" :id="countryErrorId" class="field-error">
            {{ errors.country }}
          </p>
        </div>
        <BaseInput
          v-else
          variant="blockhaven"
          :model-value="form[field.key]"
          :label="field.label"
          :placeholder="field.hint || field.label"
          :type="field.type || 'text'"
          :name="field.name"
          :disabled="field.key === 'email' && emailDisabled"
          :autocomplete="field.autocomplete"
          :error="errors[field.key]"
          :aria-invalid="!!errors[field.key]"
          required
          @update:model-value="emit('input', field.key, $event)"
          @blur="emit('blur', field.key)"
        />
      </template>
    </div>
  </section>
</template>

<style scoped>
.field-grid {
  display: grid;
  gap: 14px;
  margin-top: 18px;
}

.field-error {
  margin-top: 4px;
  color: #f08a8a;
  font-size: 12px;
}

@media (min-width: 620px) {
  .field-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
