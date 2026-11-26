<script setup>
import statMark from '@/assets/images/blockhaven/stat-mark.svg'

defineProps({
  statsCards: { type: Array, required: true },
})
</script>

<template>
  <section class="bh-shell stats" :aria-label="$t('blockhaven_server_stats')">
    <ul>
      <li v-for="card in statsCards" :key="card.title">
        <img :src="statMark" width="44" height="44" alt="" />
        <div>
          <p class="stat-title">{{ card.title }}</p>
          <p class="stat-caption">{{ card.caption }}</p>
        </div>
        <strong>{{ card.value }}</strong>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.stats {
  position: relative;
  z-index: 1;
  padding-top: 16px;
}

ul {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
  gap: 16px;
}

li {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 103px;
  min-width: 0;
  border: 1px solid var(--bh-border);
  border-radius: 20px;
  padding: 18px 16px;
  background: rgb(255 255 255 / 5%);
}

img {
  flex: none;
}
.stat-title {
  font-weight: 600;
  overflow-wrap: anywhere;
}
.stat-caption {
  color: var(--bh-subtle);
  font-size: 14px;
}

strong {
  margin-inline-start: auto;
  color: var(--bh-accent);
  font-size: 25px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.04em;
}

@media (min-width: 960px) {
  .stats {
    padding-top: 32px;
  }

  li {
    gap: 18px;
    padding-inline: 26px;
  }

  strong {
    font-size: 34px;
  }
}
</style>
