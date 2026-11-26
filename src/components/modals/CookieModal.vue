<script setup>
import { computed, onMounted, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCheckbox from '@/components/base/BaseCheckbox/BaseCheckbox.vue'
import BaseModal from '@/components/base/BaseModal/BaseModal.vue'
import { useStaticPages } from '@/composables/useStaticPages'
import { useStaticStore } from '@/stores/static'

const CONSENT_KEY = 'cookie_consent'
const SETTINGS_KEY = 'cookie_settings'
const DEFAULT_PREFERENCES = {
  essential: true,
  advertising: false,
  customization: false,
  functionality: false,
}

const { t } = useI18n()
const { getPageUrl } = useStaticPages()
const staticStore = useStaticStore()
const sectionId = useId()
const consentSaved = ref(false)
const preferencesOpen = ref(false)
let savedPreferences = { ...DEFAULT_PREFERENCES }
const preferences = ref({ ...DEFAULT_PREFERENCES })

const noticeUrl = computed(() => getPageUrl(staticStore.cookiePage))
const options = computed(() => [
  {
    key: 'advertising',
    label: t('Advertising'),
    description: t(
      'Advertising cookies are used to make advertising messages more relevant to you.',
    ),
  },
  {
    key: 'customization',
    label: t('Customization Cookies'),
    description: t(
      'We use these cookies to gather information on how our website is being used so we can continuously improve it.',
    ),
  },
  {
    key: 'functionality',
    label: t('Functionality Cookies'),
    description: t(
      'These cookies improve the performance and functionality of our website but are not essential for its use.',
    ),
  },
])

onMounted(() => {
  try {
    consentSaved.value = localStorage.getItem(CONSENT_KEY) === 'true'
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
    for (const { key } of options.value)
      savedPreferences[key] = saved?.[key] === true
  } catch {
    // Invalid or unavailable storage uses the default preferences.
  }
})

function openPreferences() {
  preferences.value = { ...savedPreferences }
  preferencesOpen.value = true
}

defineExpose({ openPreferences })

function handleSave() {
  savedPreferences = { ...preferences.value }
  preferencesOpen.value = false
  consentSaved.value = true
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(preferences.value))
    localStorage.setItem(CONSENT_KEY, 'true')
  } catch {
    // The current visit can continue when storage is unavailable.
  }
}

function handleConsent(enabled) {
  for (const { key } of options.value) preferences.value[key] = enabled
  handleSave()
}
</script>

<template>
  <aside
    v-if="!consentSaved"
    :aria-label="$t('blockhaven_cookie_notice')"
    class="cookie-banner fixed inset-x-3 bottom-3 z-50 grid max-w-[520px] gap-3 rounded-[20px] border p-4 text-sm font-normal sm:left-auto sm:p-5"
  >
    <p>
      {{ $t('cookie_modal_text') }}
      <RouterLink
        v-if="noticeUrl"
        :to="noticeUrl"
        class="inline-flex min-h-10 items-center text-[var(--bh-accent)] underline"
      >
        {{ $t('cookie_modal_link') }}
      </RouterLink>
    </p>
    <div class="flex flex-wrap gap-2">
      <BaseButton
        variant="blockhaven"
        class="!px-3"
        aria-haspopup="dialog"
        @click="openPreferences"
      >
        {{ $t('Manage cookies') }}
      </BaseButton>
      <BaseButton
        variant="blockhaven"
        class="!px-3"
        @click="handleConsent(false)"
      >
        {{ $t('Decline') }}
      </BaseButton>
      <BaseButton
        variant="blockhaven-accent"
        class="!px-3"
        @click="handleConsent(true)"
      >
        {{ $t('Accept') }}
      </BaseButton>
    </div>
  </aside>

  <BaseModal
    class="cookie-preferences"
    :aria-labelledby="sectionId"
    :show="preferencesOpen"
    :close-label="$t('Back')"
    @close="preferencesOpen = false"
  >
    <form class="grid gap-3 p-4 sm:p-5" @submit.prevent="handleSave">
      <h2
        :id="sectionId"
        class="mr-12 flex min-h-11 items-center text-xl font-bold"
      >
        {{ $t('Manage cookies') }}
      </h2>
      <div
        v-for="option in options"
        :key="option.key"
        class="rounded-xl border border-white/10 px-3 pb-3"
      >
        <BaseCheckbox
          v-model="preferences[option.key]"
          variant="blockhaven"
          :aria-describedby="sectionId + '-' + option.key"
          label-classes="font-semibold !text-[var(--bh-text)]"
        >
          {{ option.label }}
        </BaseCheckbox>
        <p
          :id="sectionId + '-' + option.key"
          class="ml-7 text-sm text-[var(--bh-muted)]"
        >
          {{ option.description }}
        </p>
      </div>
      <BaseButton
        variant="blockhaven-accent"
        type="submit"
        class="justify-self-end"
      >
        {{ $t('Save Settings') }}
      </BaseButton>
    </form>
  </BaseModal>
</template>

<style scoped>
.cookie-banner {
  border-color: var(--bh-border);
  background: var(--bh-panel);
  color: var(--bh-muted);
  box-shadow: 0 12px 32px rgb(0 0 0 / 40%);
}

.cookie-banner :focus-visible {
  outline: 2px solid var(--bh-accent);
  outline-offset: 2px;
}

.cookie-preferences {
  width: min(520px, calc(100% - 24px));
  color-scheme: dark;
}
</style>
