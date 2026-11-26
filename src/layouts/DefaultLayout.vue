<script setup>
import { defineAsyncComponent, provide, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from '@/stores/preferences/settings'
import DefaultHeader from '@/components/headers/DefaultHeader/DefaultHeader.vue'
import DefaultFooter from '@/components/footer/DefaultFooter.vue'
import CookieModal from '@/components/modals/CookieModal.vue'
import '@/assets/blockhaven.css'

const ContactUsModal = defineAsyncComponent(
  () => import('@/components/modals/ContactUsModal/ContactUsModal.vue'),
)

const { t } = useI18n()
const settings = useSettingsStore()
const contactTopic = ref(null)
const hasOpenedContact = ref(false)
const menuOpen = ref(false)
const cookies = ref(null)
provide('openBlockHavenCookiePreferences', () =>
  cookies.value?.openPreferences(),
)
provide('openBlockHavenContact', handleContact)

function handleContact(topic) {
  hasOpenedContact.value = true
  contactTopic.value = topic || t('contact_us_modal_title')
}
</script>

<template>
  <div
    class="relative flex min-h-screen flex-col bg-[var(--bh-bg)] text-[var(--bh-text)]"
  >
    <a href="#main-content" class="skip-link" :inert="menuOpen">{{
      $t('blockhaven_skip_to_content')
    }}</a>
    <DefaultHeader v-model:menu-open="menuOpen" @contact="handleContact" />
    <main id="main-content" class="flex-1" tabindex="-1" :inert="menuOpen">
      <slot />
    </main>
    <DefaultFooter :inert="menuOpen" @contact="handleContact" />

    <ContactUsModal
      v-if="hasOpenedContact"
      :show="contactTopic !== null"
      :topic="contactTopic || ''"
      :support-email="settings.supportEmail || ''"
      @close="contactTopic = null"
    />
    <Teleport to="body">
      <div :inert="menuOpen">
        <CookieModal ref="cookies" />
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.skip-link {
  position: fixed;
  z-index: 50;
  top: 12px;
  left: 12px;
  transform: translateY(-150%);
  border-radius: 10px;
  padding: 10px 14px;
  background: var(--bh-accent);
  color: var(--bh-bg);
  font-weight: 700;
}

.skip-link:focus {
  transform: none;
}
</style>
