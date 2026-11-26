<script setup>
import { useRoute } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import PasswordResetForm from './components/PasswordResetForm.vue'
import BaseButton from '@/components/base/BaseButton.vue'

const route = useRoute()
</script>

<template>
  <AuthLayout
    :title="$t('blockhaven_auth_forgot')"
    :subtitle="$t('password_recovery_instruction')"
  >
    <PasswordResetForm />
    <RouterLink
      :to="{ name: 'Login', query: { redirect: route.query.redirect } }"
      class="mx-auto mt-4 flex min-h-10 w-fit items-center text-sm font-semibold text-[var(--bh-accent)] hover:underline"
    >
      {{ $t('blockhaven_auth_back_to_login') }}
    </RouterLink>
    <template #aside>
      <p>{{ $t('blockhaven_auth_no_account') }}</p>
      <BaseButton
        as="RouterLink"
        variant="blockhaven"
        :to="{ name: 'Register', query: { redirect: route.query.redirect } }"
      >
        {{ $t('blockhaven_join_action') }}
      </BaseButton>
    </template>
  </AuthLayout>
</template>
