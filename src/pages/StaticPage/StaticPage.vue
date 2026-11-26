<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import ContentPage from '@/components/content/ContentPage.vue'
import { initializeLanguage } from '@/composables/initializePreferences'
import { useLanguageStore } from '@/stores/preferences/language'
import { useStaticStore } from '@/stores/static'
import { computed, inject, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import ManagedDocumentPanel from './components/ManagedDocumentPanel.vue'
import { buildManagedDocument } from './utils/managedDocument'

const props = defineProps({ id: String, slug: String })

const route = useRoute()
const router = useRouter()
const language = useLanguageStore()
const staticStore = useStaticStore()
const { locale } = useI18n()
const retryCount = ref(0)
const languageReady = ref(Boolean(language.currentLanguageId))
if (!languageReady.value)
  void initializeLanguage().then(() => {
    languageReady.value = true
  })
const openCookiePreferences = inject('openBlockHavenCookiePreferences', null)

const identifier = computed(
  () => route.params.slug || route.params.id || props.slug || props.id,
)
const page = computed(() => staticStore.currentPage)
const isCookiePolicy = computed(
  () =>
    !!page.value &&
    ((staticStore.cookiePage && page.value.id === staticStore.cookiePage.id) ||
      ['cookie-policy', 'cookie-notice'].includes(page.value.slug)),
)
const content = computed(() =>
  buildManagedDocument(page.value?.content, page.value?.title),
)
const updatedAt = computed(() => {
  const rawDate = page.value?.updated_at
  if (!rawDate) return null
  const date = new Date(rawDate)
  if (Number.isNaN(date.getTime())) return null
  const lang = locale.value === 'cz' ? 'cs' : locale.value
  return {
    iso: date.toISOString(),
    label: date.toLocaleDateString(lang, { dateStyle: 'long' }),
  }
})

watch(
  [languageReady, identifier, () => language.currentLanguageId, retryCount],
  async ([ready, id, languageId], _previous, onCleanup) => {
    if (!ready) return
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    const result = id
      ? await staticStore.fetchPageById(id, {
          languageId,
          signal: controller.signal,
        })
      : 'not-found'
    if (result === 'not-found' && !controller.signal.aborted) {
      void router.replace({
        name: 'NotFound',
        params: { pathMatch: route.path.split('/').filter(Boolean) },
        query: route.query,
        hash: route.hash,
      })
    }
  },
  { immediate: true },
)

watch(
  page,
  loadedPage => {
    if (loadedPage && route.hash)
      document.getElementById(route.hash.slice(1))?.scrollIntoView()
  },
  { flush: 'post' },
)
</script>

<template>
  <ContentPage :title="page?.title">
    <template #meta>
      <p v-if="updatedAt" class="document-date">
        {{ $t('static_page_updated') }}
        <time :datetime="updatedAt.iso">{{ updatedAt.label }}</time>
      </p>
      <BaseButton
        v-if="isCookiePolicy && openCookiePreferences"
        variant="blockhaven"
        aria-haspopup="dialog"
        class="mt-3"
        @click="openCookiePreferences"
      >
        {{ $t('Manage cookies') }}
      </BaseButton>
    </template>

    <div
      v-if="!languageReady || staticStore.loading"
      class="document-loading"
      role="status"
    >
      <span class="sr-only">{{ $t('content_loading') }}</span>
      <div class="skeleton-heading" aria-hidden="true" />
      <div class="skeleton-article" aria-hidden="true" />
    </div>
    <div v-else-if="staticStore.error" class="document-message">
      <p role="alert">{{ $t('content_unavailable') }}</p>
      <BaseButton variant="blockhaven" @click="retryCount++">{{
        $t('content_retry')
      }}</BaseButton>
    </div>
    <ManagedDocumentPanel
      v-else-if="page"
      :html="content.html"
      :outline="content.outline"
    />
  </ContentPage>
</template>

<style scoped>
.document-date {
  margin-top: 10px;
  color: var(--bh-subtle);
  font-size: 15px;
}

.document-loading {
  display: grid;
  gap: 40px;
}

.skeleton-heading,
.skeleton-article,
.document-message {
  border: 1px solid var(--bh-border);
  background: var(--bh-panel);
}

.skeleton-heading {
  width: min(100%, 430px);
  height: 60px;
  border-radius: 12px;
}

.skeleton-article,
.document-message {
  min-height: 280px;
  border-radius: 26px;
}

.document-message {
  display: flex;
  flex-wrap: wrap;
  align-content: start;
  align-items: center;
  gap: 12px 16px;
  padding: 24px;
}
</style>
