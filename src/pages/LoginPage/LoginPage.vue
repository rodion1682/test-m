<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'
import { useRoute } from 'vue-router'
import SignInForm from './components/SignInForm.vue'

const route = useRoute()
</script>

<template>
  <AuthLayout :title="$t('blockhaven_auth_login')" backdrop="login">
    <SignInForm />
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
