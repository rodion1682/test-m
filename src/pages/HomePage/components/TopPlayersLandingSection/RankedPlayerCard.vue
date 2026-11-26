<script setup>
defineProps({ player: { type: Object, required: true } })
</script>

<template>
  <li class="rank-card">
    <p v-if="player.rank === 1" class="bh-section-label">
      {{ $t('blockhaven_season_leader') }}
    </p>
    <strong class="rank">#{{ player.rank }}</strong>
    <div class="player">
      <p class="player-name">{{ player.name }}</p>
      <p class="trend" :class="'trend--' + player.trend">
        <span aria-hidden="true">{{
          player.trend === 'up' ? '↑' : player.trend === 'down' ? '↓' : '→'
        }}</span>
        <span v-if="player.trend === 'up'">{{
          $t('blockhaven_rank_rising')
        }}</span>
        <span v-else-if="player.trend === 'down'">{{
          $t('blockhaven_rank_falling')
        }}</span>
        <span v-else>{{ $t('blockhaven_rank_stable') }}</span>
      </p>
    </div>
  </li>
</template>

<style scoped>
.rank-card {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 79px;
  border: 1px solid var(--bh-border);
  border-radius: 18px;
  padding: 12px 15px;
  background: var(--bh-panel);
}

.rank-card:first-child {
  flex-direction: column;
  align-items: start;
  gap: 14px;
  border-color: rgb(255 181 71 / 35%);
  border-radius: 26px;
  padding: 28px;
  background: radial-gradient(
      ellipse at left top,
      rgb(255 181 71 / 18%),
      transparent 60%
    ),
    var(--bh-panel);
}

.rank {
  flex: 0 0 50px;
  color: var(--bh-violet);
  font-size: 27px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.05em;
}

.rank-card:first-child .rank {
  flex-basis: auto;
  color: var(--bh-accent);
  font-size: 60px;
  line-height: 0.92;
}

.player {
  min-width: 0;
}
.player-name {
  font-size: 15px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.rank-card:first-child .player-name {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.1;
}

.trend {
  display: flex;
  gap: 4px;
  margin-top: 4px;
  color: var(--bh-muted);
  font-size: 13px;
  font-weight: 600;
}
.trend--up {
  color: #75efbc;
}
.trend--down {
  color: #ff7d93;
}

.rank-card:first-child .trend {
  width: fit-content;
  margin-top: 14px;
  padding: 6px 10px;
  border-radius: 8px;
  background: rgb(255 255 255 / 7%);
}

@media (min-width: 1000px) {
  .rank-card:first-child .rank {
    font-size: 88px;
  }
}
</style>
