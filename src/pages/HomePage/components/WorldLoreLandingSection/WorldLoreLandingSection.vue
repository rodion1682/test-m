<script setup>
import shattered from '@/assets/images/blockhaven/home-lore-shattered.webp'
import lanterns from '@/assets/images/blockhaven/home-lore-lanterns.webp'
import warden from '@/assets/images/blockhaven/home-lore-warden.webp'
import BaseButton from '@/components/base/BaseButton.vue'
import { LoreArrowIcon } from '@/components/icons'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const stories = computed(() => [
  {
    image: shattered,
    title: t('blockhaven_lore_shattered'),
    description: t('blockhaven_lore_shattered_text'),
  },
  {
    image: lanterns,
    title: t('blockhaven_lore_lanterns'),
    description: t('blockhaven_lore_lanterns_text'),
  },
  {
    image: warden,
    title: t('blockhaven_lore_warden'),
    description: t('blockhaven_lore_warden_text'),
  },
])
</script>

<template>
  <section class="bh-shell lore" aria-labelledby="lore-title">
    <header>
      <div>
        <p class="bh-section-label">{{ $t('blockhaven_world_lore') }}</p>
        <h2 id="lore-title" class="bh-section-title mt-3">
          {{ $t('blockhaven_lore_title') }}
        </h2>
      </div>
      <BaseButton
        as="RouterLink"
        variant="blockhaven"
        :to="{ name: 'LorePage' }"
      >
        {{ $t('blockhaven_lore_read') }}
        <SvgIcon :icon="LoreArrowIcon" class="size-[18px]" inherit-color />
      </BaseButton>
    </header>

    <div class="lore-grid">
      <article v-for="story in stories" :key="story.image">
        <img
          :src="story.image"
          alt=""
          width="430"
          height="241"
          loading="lazy"
        />
        <div class="lore-copy">
          <h3>{{ story.title }}</h3>
          <p>{{ story.description }}</p>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.lore header {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 32px;
}

.lore .bh-button {
  min-height: 52px;
}

.lore-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(255px, 100%), 1fr));
  gap: 16px;
}

article {
  overflow: hidden;
  border: 1px solid var(--bh-border);
  border-radius: 24px;
  background: var(--bh-panel);
}

article > img {
  width: 100%;
  height: auto;
  aspect-ratio: 430 / 242;
  object-fit: cover;
}

.lore-copy {
  padding: 24px;
}
h3 {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.55;
}
.lore-copy p {
  margin-top: 10px;
  color: var(--bh-muted);
  font-size: 15px;
  line-height: 1.6;
}
</style>
