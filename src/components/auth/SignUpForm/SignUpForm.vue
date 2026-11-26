<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import { useStaticPages } from '@/composables/useStaticPages'
import { useRegistration } from '@/composables/useRegistration'

defineProps({
  inline: Boolean,
})

const { termsPage, privacyPage, getPageUrl } = useStaticPages()
const { form, errors, error, pending, validatePhone, handleSubmit } =
  useRegistration()
</script>

<template>
  <form
    class="registration-form"
    :class="{ 'registration-inline': inline }"
    :aria-busy="pending"
    @submit.prevent="handleSubmit"
  >
    <div class="registration-contact">
      <BaseInput
        v-model="form.nickname"
        variant="blockhaven"
        name="nickname"
        autocomplete="nickname"
        :label="
          inline
            ? $t('blockhaven_join_username')
            : $t('blockhaven_auth_nickname')
        "
        placeholder="Steve_2012"
        :error="errors.nickname"
        required
      />
      <BaseInput
        v-model="form.email"
        variant="blockhaven"
        name="email"
        type="email"
        autocomplete="email"
        :label="
          inline ? $t('blockhaven_join_email') : $t('blockhaven_auth_email')
        "
        placeholder="you@mail.com"
        :error="errors.email"
        required
      />
    </div>
    <div class="registration-pair">
      <BaseInput
        v-model="form.firstName"
        variant="blockhaven"
        name="name"
        autocomplete="given-name"
        :label="$t('signup_first_name_label')"
        :error="errors.firstName"
        required
      />
      <BaseInput
        v-model="form.lastName"
        variant="blockhaven"
        name="surname"
        autocomplete="family-name"
        :label="$t('signup_last_name_label')"
        :error="errors.lastName"
        required
      />
    </div>
    <div class="registration-phone">
      <BaseInput
        v-model="form.phone"
        variant="blockhaven"
        name="phone"
        type="tel"
        autocomplete="tel"
        placeholder="+37120000000"
        :label="$t('signup_phone_label')"
        :error="errors.phone"
        required
        @blur="validatePhone"
        @invalid="validatePhone"
      />
    </div>
    <div class="registration-pair">
      <BaseInput
        v-model="form.password"
        variant="blockhaven"
        type="password"
        name="password"
        autocomplete="new-password"
        :label="$t('signup_password_label')"
        placeholder="••••••••"
        :error="errors.password"
        minlength="5"
        required
      />
      <BaseInput
        v-model="form.confirmPassword"
        variant="blockhaven"
        type="password"
        name="confirmPassword"
        autocomplete="new-password"
        :label="$t('signup_confirm_password_label')"
        placeholder="••••••••"
        :error="errors.confirmPassword"
        minlength="5"
        required
      />
    </div>
    <p v-if="error" class="text-sm text-error" role="alert">{{ error }}</p>
    <div class="registration-actions">
      <i18n-t
        keypath="blockhaven_auth_legal"
        tag="p"
        scope="global"
        class="registration-legal"
      >
        <template #terms>
          <RouterLink v-if="termsPage" :to="getPageUrl(termsPage)">{{
            $t('blockhaven_terms_of_use')
          }}</RouterLink>
          <span v-else>{{ $t('blockhaven_terms_of_use') }}</span>
        </template>
        <template #privacy>
          <RouterLink v-if="privacyPage" :to="getPageUrl(privacyPage)">{{
            $t('Privacy Policy')
          }}</RouterLink>
          <span v-else>{{ $t('Privacy Policy') }}</span>
        </template>
      </i18n-t>
      <BaseButton type="submit" variant="blockhaven-accent" :disabled="pending">
        {{ pending ? $t('signup_creating') : $t('blockhaven_join_action') }}
      </BaseButton>
    </div>
  </form>
</template>

<style scoped>
.registration-form,
.registration-contact,
.registration-pair,
.registration-actions {
  display: grid;
  gap: 14px;
}

.registration-phone {
  min-width: 0;
  min-height: 82px;
}

.registration-legal {
  color: var(--bh-muted);
  font-size: 13px;
  line-height: 1.6;
}

.registration-legal a {
  color: var(--bh-accent);
  text-decoration: underline;
}

.registration-actions button {
  min-height: 56px;
}

@media (min-width: 460px) {
  .registration-pair,
  .registration-inline .registration-contact {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .registration-inline .registration-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
  }

  .registration-inline .registration-legal {
    flex: 1 1 220px;
  }

  .registration-inline .registration-actions button {
    min-height: 54px;
    padding-inline: 26px;
  }
}
</style>
