<script setup>
import { computed, onBeforeMount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  initializeLanguage,
  initializePreferences,
} from '@/composables/initializePreferences'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/session/auth'
import { useCartStore } from '@/stores/commerce/cart'
import { useCurrencyStore } from '@/stores/preferences/currency'
import { useLanguageStore } from '@/stores/preferences/language'
import { useSettingsStore } from '@/stores/preferences/settings'
import { useStaticStore } from '@/stores/static'
import { useUserStore } from '@/stores/account/user'
import DefaultLayout from '@/layouts/DefaultLayout.vue'

const route = useRoute()
const appStore = useAppStore()
const authStore = useAuthStore()
const cartStore = useCartStore()
const currencyStore = useCurrencyStore()
const languageStore = useLanguageStore()
const settingsStore = useSettingsStore()
const staticStore = useStaticStore()
const userStore = useUserStore()
const preferencesReady = ref(false)

const sessionReady = computed(
  () =>
    authStore.authCheckedOnce &&
    authStore.isAuthenticated &&
    !authStore.isLoading,
)
const accountReady = computed(
  () => preferencesReady.value && sessionReady.value,
)

watch(
  [
    () => currencyStore.currentCurrencyCode,
    () => languageStore.currentLanguageId,
  ],
  () => {
    if (preferencesReady.value) void settingsStore.ensureSettings()
  },
)

watch(
  () => languageStore.currentLanguageId,
  () => {
    void initializeLanguage().then(() => staticStore.ensurePages())
  },
)

watch(
  sessionReady,
  ready => {
    if (ready) void userStore.fetchProfile().catch(() => {})
  },
  { immediate: true },
)

watch(
  [
    accountReady,
    () => Boolean(route.name),
    () => currencyStore.currentCurrencyCode,
  ],
  ([ready, routeReady, currencyCode]) => {
    if (
      ready &&
      routeReady &&
      route.name !== 'CheckoutPage' &&
      cartStore.loadedCurrency !== currencyCode
    )
      void cartStore.fetchCart()
  },
)

onBeforeMount(async () => {
  try {
    await Promise.all([
      initializeLanguage().then(() => staticStore.ensurePages()),
      initializePreferences().then(() => {
        preferencesReady.value = true
        appStore.setAppLoading(false)
        return settingsStore.ensureSettings()
      }),
    ])
  } catch (error) {
    console.error('Error initializing app:', error)
    appStore.setInitializationError(error)
    appStore.setAppLoading(false)
  }
})
</script>

<template>
  <DefaultLayout>
    <RouterView v-slot="{ Component }">
      <component :is="Component" />
    </RouterView>
  </DefaultLayout>
</template>
