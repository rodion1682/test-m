<script setup>
import { useProfileForm } from './useProfileForm'
import AccountPasswordForm from '../security/AccountPasswordForm.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import AccountNicknameField from '@/components/auth/AccountNicknameField.vue'
import BaseSelect from '@/components/base/BaseSelect/BaseSelect.vue'

const {
  profile,
  nickname,
  phoneError,
  validatePhone,
  pending,
  profileReady,
  profileError,
  profileLoading,
  retryProfile,
  countryOptions,
  selectedCountry,
  saveProfile,
} = useProfileForm()
</script>

<template>
  <div class="account-stack">
    <p v-if="profileLoading" class="sr-only" role="status">
      {{ $t('content_loading') }}
    </p>
    <div v-else-if="profileError" class="account-panel">
      <p role="alert">{{ $t('content_unavailable') }}</p>
      <BaseButton variant="blockhaven" class="mt-3" @click="retryProfile">
        {{ $t('content_retry') }}
      </BaseButton>
    </div>
    <form
      class="account-form"
      :aria-busy="profileLoading"
      @submit.prevent="
        saveProfile('personal', $t('Personal information updated'))
      "
    >
      <div class="account-panel">
        <h2>{{ $t('Personal Information') }}</h2>
        <fieldset class="account-fields" :disabled="!profileReady">
          <AccountNicknameField :nickname="nickname" />
          <BaseInput
            v-model="profile.email"
            variant="blockhaven"
            type="email"
            name="email"
            autocomplete="email"
            :label="$t('Email')"
          />
          <BaseInput
            v-model="profile.name"
            variant="blockhaven"
            name="given-name"
            autocomplete="given-name"
            :label="$t('Name')"
          />
          <BaseInput
            v-model="profile.surname"
            variant="blockhaven"
            name="family-name"
            autocomplete="family-name"
            :label="$t('Surname')"
          />
          <BaseInput
            v-model="profile.phone"
            variant="blockhaven"
            name="phone"
            type="tel"
            autocomplete="tel"
            placeholder="+37120000000"
            :label="$t('Phone Number')"
            :error="phoneError"
            required
            @blur="validatePhone"
            @invalid="validatePhone"
          />
        </fieldset>
      </div>
      <BaseButton
        type="submit"
        variant="blockhaven-accent"
        class="account-form-submit"
        :disabled="pending || !profileReady"
      >
        {{ $t('Save information') }}
      </BaseButton>
    </form>

    <form
      class="account-form"
      :aria-busy="profileLoading"
      @submit.prevent="saveProfile('billing', $t('Billing address updated'))"
    >
      <div class="account-panel">
        <h2>{{ $t('Billing Address') }}</h2>
        <fieldset class="account-fields" :disabled="!profileReady">
          <BaseSelect
            id="account-country"
            v-model="selectedCountry"
            name="country"
            autocomplete="country"
            :label="$t('Country')"
            :options="countryOptions"
            show-label
          />
          <BaseInput
            v-model="profile.city"
            variant="blockhaven"
            name="city"
            autocomplete="address-level2"
            :label="$t('City')"
          />
          <BaseInput
            v-model="profile.zip"
            variant="blockhaven"
            name="zip"
            autocomplete="postal-code"
            :label="$t('Zip Code')"
          />
          <BaseInput
            v-model="profile.address"
            variant="blockhaven"
            name="address"
            autocomplete="street-address"
            :label="$t('Address')"
          />
        </fieldset>
      </div>
      <BaseButton
        type="submit"
        variant="blockhaven-accent"
        class="account-form-submit"
        :disabled="pending || !profileReady"
      >
        {{ $t('Save information') }}
      </BaseButton>
    </form>

    <AccountPasswordForm />
  </div>
</template>
