<script setup>
import brand from '@/assets/images/blockhaven/brand.svg'
import favicon from '@/assets/images/blockhaven/favicon.svg'

defineProps({ variant: { type: String, default: 'full' } })
</script>

<template>
  <RouterLink :to="{ name: 'HomePage' }" class="brand" aria-label="BlockHaven">
    <picture>
      <source
        v-if="variant === 'responsive'"
        media="(min-width: 768px)"
        :srcset="brand"
      />
      <img
        :src="variant === 'full' ? brand : favicon"
        width="38"
        height="38"
        alt=""
      />
    </picture>
    <span
      v-if="variant !== 'compact'"
      :class="{ 'hidden md:inline': variant === 'responsive' }"
    >
      BlockHaven
    </span>
  </RouterLink>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  gap: 5px;
  min-width: 44px;
  min-height: 44px;
  color: var(--bh-text);
  font-size: 18px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: -0.04em;
}

@media (min-width: 480px) {
  .brand {
    gap: 12px;
    font-size: 21px;
  }
}
</style>
