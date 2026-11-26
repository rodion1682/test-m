<script setup>
import { useId } from 'vue'
import HeroArtwork from './HeroArtwork.vue'
import HeroServerAddress from './HeroServerAddress.vue'
import HeroStoreLink from './HeroStoreLink.vue'

defineProps({
  serverAddress: { type: String, default: '' },
  loading: Boolean,
  error: Boolean,
})

defineEmits(['copy-address', 'retry-settings'])

const titleId = useId()
</script>

<template>
  <section class="hero" :aria-labelledby="titleId">
    <div class="hero-layout mx-auto">
      <div class="hero-content grid min-w-0 justify-items-start">
        <p class="hero-badge">{{ $t('home_hero_server_badge') }}</p>
        <h1 :id="titleId" class="hero-title">
          {{ $t('home_hero_title') }}
          <span>{{ $t('home_hero_title_accent') }}</span>
        </h1>
        <p class="hero-description">{{ $t('home_hero_description') }}</p>
        <div class="flex w-full flex-wrap items-center gap-[14px]">
          <HeroStoreLink />
          <HeroServerAddress
            :address="serverAddress"
            :loading="loading"
            :error="error"
            @copy="$emit('copy-address')"
            @retry="$emit('retry-settings')"
          />
        </div>
      </div>
      <HeroArtwork />
    </div>
  </section>
</template>

<style scoped>
.hero {
  --hero-accent: #ffb547;
  --hero-text: #f3f0ff;
  --hero-muted: #ada7cf;
  background-color: var(--bh-bg);
  background-image: var(--bh-hero-glow);
  color: var(--hero-text);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
}

.hero-layout {
  display: grid;
  align-items: center;
  gap: 24px;
  max-width: 1440px;
  padding: 32px 16px 24px;
}

.hero-content {
  gap: 18px;
}

.hero-badge {
  @apply inline-flex items-center gap-2.5;
  padding: 9px 15px;
  border: 1px solid rgb(255 255 255 / 10%);
  border-radius: 10px;
  background: rgb(255 255 255 / 5%);
  color: #d9d4f2;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.55;
}

.hero-badge::before {
  flex: 0 0 8px;
  height: 8px;
  background: var(--hero-accent);
  box-shadow: 0 0 10px var(--hero-accent);
  content: '';
}

.hero-title {
  font-size: 36px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.05em;
  overflow-wrap: anywhere;
}

.hero-title span {
  display: block;
  max-width: 6em;
  color: var(--hero-accent);
}

.hero-description {
  max-width: 540px;
  color: var(--hero-muted);
  font-size: 16px;
  line-height: 1.65;
}

@media (min-width: 960px) {
  .hero-layout {
    grid-template-columns: minmax(0, 634fr) minmax(0, 654fr);
    gap: 40px;
    padding: 12px 40px 100px;
  }

  .hero-content {
    gap: 26px;
  }

  .hero-title {
    font-size: 64px;
  }

  .hero-description {
    font-size: 19px;
  }
}

@media (min-width: 1280px) {
  .hero-layout {
    padding-inline: 56px;
  }

  .hero-title {
    font-size: 90px;
  }
}
</style>
