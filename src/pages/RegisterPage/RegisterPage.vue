<script setup>
import { useRoute } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import SignUpForm from '@/components/auth/SignUpForm/SignUpForm.vue'
import BaseButton from '@/components/base/BaseButton.vue'

const route = useRoute()
</script>

<template>
  <AuthLayout
    :title="$t('blockhaven_join_action')"
    :subtitle="$t('blockhaven_auth_register_description')"
  >
    <SignUpForm />
    <template #aside>
      <p>{{ $t('blockhaven_auth_existing_account') }}</p>
      <BaseButton
        as="RouterLink"
        variant="blockhaven"
        :to="{ name: 'Login', query: { redirect: route.query.redirect } }"
      >
        {{ $t('blockhaven_auth_login') }}
      </BaseButton>
    </template>
  </AuthLayout>
</template>
