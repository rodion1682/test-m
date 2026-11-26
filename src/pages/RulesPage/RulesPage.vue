<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ContentAccordionItem from '@/components/content/ContentAccordionItem.vue'
import ContentPage from '@/components/content/ContentPage.vue'
import { getRuleSections } from './content/ruleSections'

const { t } = useI18n()
const openSection = ref(0)
const sections = computed(() => getRuleSections(t))

function toggleSection(index) {
  openSection.value = openSection.value === index ? null : index
}
</script>

<template>
  <ContentPage
    :title="$t('rules_page_title')"
    :subtitle="$t('rules_page_subtitle')"
  >
    <div class="rules-list">
      <ContentAccordionItem
        v-for="(section, index) in sections"
        :key="index"
        :title="section.title"
        :expanded="openSection === index"
        @toggle="toggleSection(index)"
      >
        <template #prefix>
          <span class="section-index" aria-hidden="true">{{
            String(index + 1).padStart(2, '0')
          }}</span>
        </template>
        <div class="rule-grid">
          <div
            v-for="rule in section.rules"
            :key="rule.title"
            class="rule-card"
          >
            <h3>{{ rule.title }}</h3>
            <p>{{ rule.description }}</p>
          </div>
        </div>
      </ContentAccordionItem>
    </div>
  </ContentPage>
</template>

<style scoped>
.rules-list {
  display: grid;
  gap: 12px;
  --accordion-radius: 22px;
  --accordion-trigger-gap: 14px;
}

.section-index {
  display: grid;
  flex: none;
  width: 20px;
  height: 36px;
  align-items: center;
  color: var(--bh-subtle);
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.rule-grid {
  display: grid;
  gap: 12px;
}

.rule-card {
  padding: 16px;
  border: 1px solid rgb(255 255 255 / 6%);
  border-radius: 18px;
  background: var(--bh-bg);
}

.rule-card h3 {
  margin-bottom: 8px;
  color: var(--bh-accent);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.rule-card p {
  color: var(--bh-muted);
  font-size: 15px;
  line-height: 1.65;
}

@media (min-width: 640px) {
  .rule-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .rules-list {
    --accordion-desktop-padding: 26px;
    --accordion-trigger-height: 82px;
    --accordion-title-size: 21px;
  }

  .rule-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .rule-card {
    min-height: 151px;
    padding: 18px;
  }
}
</style>
