<script setup>
defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
})
</script>

<template>
  <div class="content-page bh-content-glow">
    <div class="bh-shell">
      <header v-if="title" class="content-header">
        <h1>{{ title }}</h1>
        <p v-if="subtitle">{{ subtitle }}</p>
        <slot name="meta" />
      </header>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.content-page {
  min-height: 440px;
  padding-block: 16px 64px;
  color: var(--bh-text);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.content-header {
  margin-bottom: 28px;
}

.content-header h1 {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.045em;
}

.content-header p {
  margin-top: 10px;
  color: var(--bh-muted);
  font-size: 18px;
}

.content-page :deep(:focus-visible) {
  outline: 2px solid var(--bh-accent);
  outline-offset: 3px;
}

@media (min-width: 960px) {
  .content-page {
    padding-bottom: 112px;
  }

  .content-header {
    margin-bottom: 40px;
  }

  .content-header h1 {
    font-size: 60px;
    line-height: 1;
  }
}
</style>
