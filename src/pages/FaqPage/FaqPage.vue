<script setup>
import { computed, inject, ref, watch } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import ContentAccordionItem from '@/components/content/ContentAccordionItem.vue'
import ContentPage from '@/components/content/ContentPage.vue'
import campsite from '@/assets/images/blockhaven/lore-warden.jpg'
import { useFaqStore } from './stores/faq'
import { initializeLanguage } from '@/composables/initializePreferences'
import { useLanguageStore } from '@/stores/preferences/language'

const faqStore = useFaqStore()
const language = useLanguageStore()
const openContact = inject('openBlockHavenContact', null)
const openQuestion = ref(0)
const retryCount = ref(0)
const languageReady = ref(Boolean(language.currentLanguageId))
if (!languageReady.value)
  void initializeLanguage().then(() => {
    languageReady.value = true
  })
const questions = computed(() =>
  faqStore.faqs.filter(
    item => typeof item?.question === 'string' && item.question.trim(),
  ),
)

watch(
  [languageReady, () => language.currentLanguageId, retryCount],
  ([ready, languageId], _previous, onCleanup) => {
    if (!ready) return
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    openQuestion.value = 0
    void faqStore.fetchFaqs({ languageId, signal: controller.signal })
  },
  { immediate: true },
)

function toggleQuestion(index) {
  openQuestion.value = openQuestion.value === index ? null : index
}
</script>

<template>
  <ContentPage :title="$t('faq_page_title')">
    <div class="faq-layout">
      <img
        class="faq-art"
        :src="campsite"
        alt=""
        width="422"
        height="562"
        loading="lazy"
        decoding="async"
      />
      <div class="faq-list">
        <div
          v-if="!languageReady || faqStore.loading"
          class="faq-placeholder"
          role="status"
        >
          <span class="sr-only">{{ $t('content_loading') }}</span>
          <div
            v-for="index in 5"
            :key="index"
            class="faq-loading-card"
            aria-hidden="true"
          />
        </div>
        <div v-else-if="faqStore.error" class="faq-message">
          <p role="alert">{{ $t('content_unavailable') }}</p>
          <BaseButton variant="blockhaven" @click="retryCount++">{{
            $t('content_retry')
          }}</BaseButton>
        </div>
        <p v-else-if="!questions.length" class="faq-message" role="status">
          {{ $t('faq_page_empty') }}
        </p>
        <ContentAccordionItem
          v-for="(faq, index) in questions"
          v-else
          :key="faq.id ?? index"
          :title="faq.question"
          :expanded="openQuestion === index"
          @toggle="toggleQuestion(index)"
        >
          <p class="answer">{{ faq.answer }}</p>
        </ContentAccordionItem>

        <div v-if="openContact" class="faq-support">
          <p>{{ $t('faq_page_contact_prompt') }}</p>
          <BaseButton variant="blockhaven" @click="openContact()">{{
            $t('blockhaven_contact_title')
          }}</BaseButton>
        </div>
      </div>
    </div>
  </ContentPage>
</template>

<style scoped>
.faq-layout,
.faq-list,
.faq-placeholder {
  display: grid;
  gap: 12px;
  align-content: start;
}

.faq-layout {
  gap: 20px;
}

.faq-art {
  display: none;
}

.faq-loading-card,
.faq-message {
  min-height: 66px;
  border: 1px solid var(--bh-border);
  border-radius: 18px;
  background: var(--bh-panel);
}

.faq-message {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  padding: 16px;
}

.answer {
  color: var(--bh-muted);
  line-height: 1.65;
  white-space: pre-line;
}

.faq-support {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
  padding: 20px 22px;
  border: 1px solid rgb(132 92 255 / 20%);
  border-radius: 18px;
  background: rgb(132 92 255 / 10%);
  color: var(--bh-link);
}

@media (min-width: 960px) {
  .faq-layout {
    grid-template-columns: minmax(0, 422fr) minmax(0, 866fr);
    gap: 40px;
  }

  .faq-art {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 422 / 562;
    object-fit: cover;
    border: 1px solid rgb(255 255 255 / 10%);
    border-radius: 28px;
  }

  .faq-loading-card {
    min-height: 78px;
  }
}
</style>
