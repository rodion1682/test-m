<script setup>
import SignUpForm from '@/components/auth/SignUpForm/SignUpForm.vue'
</script>

<template>
  <section class="bh-shell join" aria-labelledby="join-title">
    <div>
      <h2 id="join-title" class="bh-section-title">
        {{ $t('blockhaven_join_title') }}
      </h2>
      <p class="intro">{{ $t('blockhaven_join_description') }}</p>
    </div>

    <SignUpForm inline />
  </section>
</template>

<style scoped>
.join {
  display: grid;
  align-items: center;
  gap: 24px;
  min-height: 244px;
  border: 1px solid var(--bh-border);
  border-radius: 32px;
  padding: 24px;
  background: radial-gradient(
      ellipse at left top,
      rgb(255 181 71 / 16%),
      transparent 59%
    ),
    var(--bh-panel);
}

.intro {
  max-width: 485px;
  margin-top: 16px;
  color: var(--bh-muted);
  font-size: 18px;
  line-height: 1.67;
}

@media (min-width: 1000px) {
  .join {
    grid-template-columns: minmax(0, 515fr) minmax(0, 659fr);
    gap: 56px;
    padding: 48px;
  }

  .join h2 {
    font-size: 48px;
  }
}
</style>
