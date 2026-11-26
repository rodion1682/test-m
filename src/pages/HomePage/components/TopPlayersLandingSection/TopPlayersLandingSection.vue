<script setup>
import RankedPlayerCard from './RankedPlayerCard.vue'

defineProps({
  players: { type: Array, required: true },
  season: { type: String, required: true },
})
</script>

<template>
  <section
    id="top-players"
    class="bh-shell rankings"
    aria-labelledby="rankings-title"
  >
    <header class="rankings-header">
      <div>
        <p class="bh-section-label">{{ $t('blockhaven_ranked_players') }}</p>
        <h2 id="rankings-title" class="bh-section-title mt-3">
          {{ $t('blockhaven_top_players') }}
        </h2>
        <p class="summary">{{ $t('blockhaven_rankings_description') }}</p>
      </div>
      <p class="season">{{ $t('blockhaven_season', { season }) }}</p>
    </header>

    <ol class="rankings-grid">
      <RankedPlayerCard
        v-for="player in players"
        :key="player.rank"
        :player="player"
      />
    </ol>
  </section>
</template>

<style scoped>
.rankings {
  scroll-margin-top: 110px;
}

.rankings-header {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 32px;
}

.summary {
  margin-top: 10px;
  color: var(--bh-muted);
}

.season {
  border-radius: 12px;
  padding: 10px 16px;
  background: rgb(132 92 255 / 18%);
  color: #c2afff;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.rankings-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}

.rankings-grid > :first-child {
  grid-column: 1 / -1;
}

@media (min-width: 480px) {
  .rankings-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1000px) {
  .rankings-grid {
    grid-template-columns: minmax(0, 1.54fr) repeat(3, minmax(0, 1fr));
  }
  .rankings-grid > :first-child {
    grid-column: 1;
    grid-row: span 3;
    margin-right: 4px;
  }
}
</style>
