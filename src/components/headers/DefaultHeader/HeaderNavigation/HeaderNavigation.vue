<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
defineEmits(['contact', 'navigate'])
</script>

<template>
  <nav class="navigation" :aria-label="$t('blockhaven_primary_navigation')">
    <RouterLink :to="{ name: 'ProductListPage' }" @click="$emit('navigate')">{{
      $t('Store')
    }}</RouterLink>
    <RouterLink :to="{ name: 'LorePage' }" @click="$emit('navigate')">{{
      $t('Lore')
    }}</RouterLink>
    <RouterLink :to="{ name: 'RulesPage' }" @click="$emit('navigate')">{{
      $t('blockhaven_guidelines')
    }}</RouterLink>
    <RouterLink :to="{ name: 'FaqPage' }" @click="$emit('navigate')">{{
      $t('FAQ')
    }}</RouterLink>
    <BaseButton variant="plain" type="button" @click="$emit('contact')">
      {{ $t('blockhaven_contact') }}
    </BaseButton>
  </nav>
</template>

<style scoped>
.navigation {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--bh-link);
  font-size: 15px;
  font-weight: 500;
  line-height: 24px;
}

.navigation > * {
  display: flex;
  align-items: center;
  min-height: 44px;
}

.navigation > :is(:hover, .router-link-active) {
  color: var(--bh-accent);
}

@media (min-width: 1280px) {
  .navigation {
    align-items: center;
    flex-direction: row;
    gap: 30px;
  }
}
</style>
