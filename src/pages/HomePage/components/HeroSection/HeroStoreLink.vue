<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { HeroStoreIcon } from '@/components/icons'
</script>

<template>
  <BaseButton
    as="RouterLink"
    variant="plain"
    :to="{ name: 'ProductListPage' }"
    class="hero-store flex items-center justify-center"
  >
    {{ $t('home_hero_store') }}
    <SvgIcon :icon="HeroStoreIcon" class="size-5" inherit-color />
  </BaseButton>
</template>

<style scoped>
.hero-store {
  gap: 12px;
  min-height: 60px;
  padding: 8px 30px;
  border-radius: 14px;
  background: var(--hero-accent);
  box-shadow:
    0 4px #b9770f,
    0 18px 40px rgb(255 181 71 / 22%);
  color: #2a1700;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.3;
}

.hero-store:hover {
  background: #ffc46a;
}
.hero-store:focus-visible {
  outline: 2px solid var(--hero-text);
  outline-offset: 4px;
}
</style>
