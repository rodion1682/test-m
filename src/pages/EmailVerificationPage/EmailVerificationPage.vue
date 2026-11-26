<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import '@/assets/status-page.css'

defineProps({ state: { type: String, default: '' } })
</script>

<template>
  <div class="bh-shell status-page">
    <section class="status-panel">
      <h1 v-if="state === 'success'" class="bh-section-title">
        {{ $t('email_verification_successful') }}
      </h1>
      <h1 v-else-if="state === 'verified'" class="bh-section-title">
        {{ $t('email_already_verified') }}
      </h1>
      <h1 v-else class="bh-section-title">
        {{ $t('email_verification_title') }}
      </h1>
      <BaseButton
        as="RouterLink"
        variant="blockhaven"
        :to="{ name: 'HomePage' }"
      >
        {{ $t('Go Back Home') }}
      </BaseButton>
    </section>
  </div>
</template>
