<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import '@/assets/status-page.css'
</script>

<template>
  <div class="bh-shell status-page">
    <section class="status-panel">
      <p class="bh-section-label">404</p>
      <h1 class="bh-section-title">{{ $t('Oops! Page Not Found') }}</h1>
      <p>{{ $t('Sorry, the page you are looking for does not exist.') }}</p>
      <BaseButton
        as="RouterLink"
        variant="blockhaven-accent"
        :to="{ name: 'HomePage' }"
      >
        {{ $t('Go Back Home') }}
      </BaseButton>
    </section>
  </div>
</template>
