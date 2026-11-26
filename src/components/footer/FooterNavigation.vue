<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useStaticStore } from '@/stores/static'
import { useStaticPages } from '@/composables/useStaticPages'

defineEmits(['contact'])

const route = useRoute()
const staticPages = useStaticStore()
const { getPageUrl } = useStaticPages()
const { t } = useI18n()

const legalPages = computed(() =>
  staticPages.pages.filter(
    page =>
      (page?.slug || page?.id) && page.slug !== 'lore' && legalTitle(page),
  ),
)

function legalTitle(page) {
  if (page.title?.trim()) return page.title.trim()
  if (page.is_terms) return t('blockhaven_terms_of_use')
  if (page.is_privacy) return t('footer_privacy_policy')
  if (page.slug?.toLowerCase().includes('cookie'))
    return t('blockhaven_cookie_notice')
  return ''
}
</script>

<template>
  <nav :aria-label="$t('blockhaven_footer_navigation')">
    <div>
      <h2>{{ $t('LEGAL') }}</h2>
      <RouterLink
        v-for="page in legalPages"
        :key="page.id ?? page.slug"
        :to="getPageUrl(page)"
        >{{ legalTitle(page) }}</RouterLink
      >
    </div>
    <div>
      <h2>{{ $t('PLAYER HUB') }}</h2>
      <RouterLink :to="{ name: 'ProductListPage' }">{{
        $t('Store')
      }}</RouterLink>
      <RouterLink :to="{ name: 'LorePage' }">{{
        $t('blockhaven_world_lore')
      }}</RouterLink>
      <RouterLink
        v-slot="{ href, navigate, isExactActive }"
        :to="{ name: 'HomePage', hash: '#top-players' }"
        custom
      >
        <a
          :href="href"
          :aria-current="
            isExactActive && route.hash === '#top-players'
              ? 'location'
              : undefined
          "
          @click="navigate"
        >
          {{ $t('blockhaven_top_players') }}
        </a>
      </RouterLink>
      <RouterLink :to="{ name: 'RulesPage' }">{{
        $t('blockhaven_guidelines')
      }}</RouterLink>
    </div>
    <div>
      <h2>{{ $t('SUPPORT') }}</h2>
      <BaseButton variant="plain" type="button" @click="$emit('contact')">
        {{ $t('footer_email_support') }}
      </BaseButton>
      <BaseButton
        variant="plain"
        type="button"
        @click="$emit('contact', $t('footer_report_bug'))"
      >
        {{ $t('footer_report_bug') }}
      </BaseButton>
      <BaseButton
        variant="plain"
        type="button"
        @click="$emit('contact', $t('blockhaven_appeal_ban'))"
      >
        {{ $t('blockhaven_appeal_ban') }}
      </BaseButton>
      <RouterLink :to="{ name: 'FaqPage' }">{{ $t('FAQ') }}</RouterLink>
    </div>
  </nav>
</template>

<style scoped>
nav {
  display: grid;
  width: min(100%, 562px);
  grid-template-columns: repeat(2, minmax(0, 1fr));
  justify-content: space-between;
  gap: 24px 12px;
}
nav div {
  display: grid;
  align-content: start;
  min-width: 0;
}
h2 {
  margin-bottom: 12px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
nav :is(a, button) {
  width: fit-content;
  max-width: 100%;
  min-height: 44px;
  color: var(--bh-link);
  font-size: 15px;
  text-align: start;
}
nav a[aria-current] {
  color: var(--bh-accent);
}
nav :is(a, button):hover {
  text-decoration: underline;
}

@media (width > 600px) {
  nav {
    grid-template-columns: repeat(3, minmax(0, 150px));
    row-gap: 12px;
  }
}

@media (width > 700px) {
  nav :is(a, button) {
    min-height: 36px;
  }
}
</style>
