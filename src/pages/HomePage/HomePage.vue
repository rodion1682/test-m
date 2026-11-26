<script setup>
import BossLandingSection from './components/BossLandingSection/BossLandingSection.vue'
import HeroSection from './components/HeroSection/HeroSection.vue'
import JoinLandingSection from './components/JoinLandingSection/JoinLandingSection.vue'
import StatsSeasonLandingSection from './components/StatsSeasonLandingSection/StatsSeasonLandingSection.vue'
import TopPlayersLandingSection from './components/TopPlayersLandingSection/TopPlayersLandingSection.vue'
import WorldLoreLandingSection from './components/WorldLoreLandingSection/WorldLoreLandingSection.vue'
import { useHomeContent } from './composables/useHomeContent'
import { useToast } from '@/composables/useToast'
import { useAuthStore } from '@/stores/session/auth'
import { useSettingsStore } from '@/stores/preferences/settings'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const router = useRouter()
const settings = useSettingsStore()
const auth = useAuthStore()
const { t } = useI18n()
const toast = useToast()
const { seasonNumber, statsCards, currentBoss, topPlayers } = useHomeContent()

const serverAddress = computed(() => {
  const host = settings.settings?.game_server?.host
  return typeof host === 'string' ? host.trim() : ''
})

async function handleCopyAddress() {
  if (!serverAddress.value) return

  try {
    await navigator.clipboard.writeText(serverAddress.value)
    toast.success(t('home_server_address_copied'))
  } catch {
    toast.error(t('home_server_address_copy_failed'))
  }
}

function handleBossAction() {
  if (!auth.isAuthenticated) {
    router.push({ name: 'Register' })
    return
  }

  if (serverAddress.value) {
    handleCopyAddress()
    return
  }

  document.getElementById('play-server')?.focus()
}
</script>

<template>
  <div class="bh-home">
    <div class="home-intro">
      <HeroSection
        id="play-server"
        tabindex="-1"
        :server-address="serverAddress"
        :loading="settings.loading || (!settings.settings && !settings.error)"
        :error="Boolean(settings.error)"
        @copy-address="handleCopyAddress"
        @retry-settings="settings.fetchSettings"
      />
      <StatsSeasonLandingSection :stats-cards="statsCards" />
    </div>

    <TopPlayersLandingSection :players="topPlayers" :season="seasonNumber" />
    <BossLandingSection
      v-if="currentBoss"
      :boss="currentBoss"
      @test-strength="handleBossAction"
    />
    <WorldLoreLandingSection />
    <JoinLandingSection v-if="auth.authCheckedOnce && !auth.isAuthenticated" />
  </div>
</template>

<style scoped>
.bh-home {
  display: grid;
  gap: 64px;
  overflow-x: clip;
  padding-bottom: 64px;
  background: var(--bh-bg);
  color: var(--bh-text);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.55;
}

.home-intro {
  background-image: var(--bh-hero-glow);
}

.home-intro :deep(.hero) {
  background: transparent;
}

@media (min-width: 960px) {
  .bh-home {
    gap: 104px;
    padding-bottom: 112px;
  }

  .home-intro :deep(.hero-layout) {
    padding-bottom: 0;
  }
}
</style>
