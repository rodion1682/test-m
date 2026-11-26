<script setup>
import { useId } from 'vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'

defineProps({
  title: { type: String, required: true },
  icon: { type: String, required: true },
  tone: { type: String, required: true },
})

const titleId = useId()
</script>

<template>
  <section class="payment-result" :aria-labelledby="titleId">
    <div class="result-panel" :data-tone="tone">
      <div class="result-icon">
        <SvgIcon :icon="icon" class="size-8" inherit-color />
      </div>
      <h1 :id="titleId">{{ title }}</h1>
      <div v-if="$slots.default" class="details"><slot /></div>
      <div v-if="$slots.actions" class="actions"><slot name="actions" /></div>
    </div>
  </section>
</template>

<style scoped>
.payment-result {
  display: grid;
  min-height: 55vh;
  align-content: start;
  justify-items: center;
  padding: 32px 16px 64px;
  background: var(--bh-hero-glow), var(--bh-bg);
  color: var(--bh-text);
  font-family: var(--font-sans);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.55;
}
.result-panel {
  display: grid;
  width: min(100%, 578px);
  gap: 16px;
  justify-items: center;
  padding: 24px 16px;
  border: 1px solid var(--bh-border);
  border-radius: 26px;
  background: var(--bh-panel);
  text-align: center;
}
.result-panel h1 {
  font-family: var(--font-sans);
  font-size: 28px;
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.04em;
  overflow-wrap: anywhere;
}
.result-icon {
  display: grid;
  width: 60px;
  height: 60px;
  place-items: center;
  border-radius: 50%;
  background: rgb(255 181 71 / 13%);
  color: var(--bh-accent);
}
[data-tone='success'] .result-icon {
  background: rgb(125 232 169 / 12%);
  color: #7de8a9;
}
[data-tone='error'] .result-icon {
  background: rgb(255 145 145 / 12%);
  color: #ff9191;
}
.details {
  display: grid;
  gap: 12px;
  color: var(--bh-muted);
  overflow-wrap: anywhere;
}
.details :deep(a) {
  color: var(--bh-accent);
  text-decoration: underline;
}
.actions {
  display: grid;
  width: 100%;
  gap: 12px;
}
.actions :deep(.bh-button) {
  min-height: 48px;
}
.payment-result :deep(:focus-visible) {
  outline: 2px solid var(--bh-accent);
  outline-offset: 3px;
}

@media (min-width: 620px) {
  .payment-result {
    padding: 48px 24px 96px;
  }
  .result-panel {
    gap: 20px;
    padding: 32px;
  }
  .result-panel h1 {
    font-size: 38px;
  }
}
</style>
