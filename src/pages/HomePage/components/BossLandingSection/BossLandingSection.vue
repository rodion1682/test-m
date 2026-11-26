<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import { useId } from 'vue'

defineProps({
  boss: { type: Object, required: true },
})

defineEmits(['test-strength'])

const titleId = useId()
const rotationId = useId()
</script>

<template>
  <section class="bh-shell boss-panel" :aria-labelledby="titleId">
    <img :src="boss.image" alt="" width="380" height="455" loading="lazy" />
    <div>
      <p class="boss-tags">
        <span>{{ $t('blockhaven_boss_apex') }}</span>
        <span>{{ $t('blockhaven_boss_of_month') }}</span>
      </p>
      <h2 :id="titleId" class="bh-section-title">
        {{ $t('blockhaven_boss_meet', { name: boss.title }) }}
      </h2>
      <p class="description">{{ boss.description }}</p>
      <div class="rotation">
        <p :id="rotationId">{{ $t('blockhaven_boss_rotation') }}</p>
        <strong>{{
          $t('blockhaven_boss_days', boss.daysLeft, {
            named: { count: boss.daysLeft },
          })
        }}</strong>
        <progress
          :value="boss.rotationElapsed"
          :max="boss.rotationDays"
          :aria-labelledby="rotationId"
        />
      </div>
      <BaseButton
        variant="blockhaven"
        type="button"
        @click="$emit('test-strength')"
      >
        {{ $t('blockhaven_boss_action') }}
      </BaseButton>
    </div>
  </section>
</template>

<style scoped>
.boss-panel {
  display: grid;
  align-items: center;
  gap: 20px;
  min-height: 300px;
  border: 1px solid rgb(132 92 255 / 30%);
  border-radius: 32px;
  padding: 24px 20px;
  background: radial-gradient(
      ellipse at 25% 45%,
      rgb(132 92 255 / 34%),
      transparent 56%
    ),
    var(--bh-panel);
}

img {
  width: min(100%, 380px);
  aspect-ratio: 380 / 455;
  object-fit: contain;
  justify-self: center;
}

.boss-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.boss-tags span {
  padding: 7px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
}
.boss-tags span:first-child {
  background: rgb(255 96 120 / 16%);
  color: #ff8297;
}
.boss-tags span:last-child {
  background: rgb(132 92 255 / 20%);
  color: #c2afff;
}

.description {
  margin-block: 20px;
  color: var(--bh-muted);
  font-size: 18px;
  line-height: 1.72;
  overflow-wrap: anywhere;
}

.rotation {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px 12px;
  max-width: 440px;
  margin-bottom: 24px;
  color: var(--bh-muted);
  font-size: 14px;
}

.rotation strong {
  color: var(--bh-text);
}

progress {
  grid-column: 1 / -1;
  width: 100%;
  height: 8px;
  overflow: hidden;
  border-radius: 10px;
  accent-color: var(--bh-violet);
  background: rgb(255 255 255 / 8%);
}
progress::-webkit-progress-bar {
  background: rgb(255 255 255 / 8%);
}
progress::-webkit-progress-value {
  border-radius: 10px;
  background: var(--bh-violet);
}
progress::-moz-progress-bar {
  border-radius: 10px;
  background: var(--bh-violet);
}

.bh-button {
  min-height: 54px;
  padding-inline: 24px;
}

@media (min-width: 900px) {
  .boss-panel {
    grid-template-columns: minmax(0, 380fr) minmax(0, 809fr);
    gap: 40px;
    padding: 40px 48px;
  }
}
</style>
