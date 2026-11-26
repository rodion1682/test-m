import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useHomeShowcase } from './useHomeShowcase'

export function useHomeContent() {
  const { t } = useI18n()
  const { currentSeason, currentBoss, topPlayers } = useHomeShowcase()

  const seasonNumber = computed(() =>
    String(currentSeason.value).padStart(2, '0'),
  )
  const statsCards = computed(() => [
    {
      value: '15.2K',
      title: t('blockhaven_stat_elite'),
      caption: t('home_stats_this_season'),
    },
    {
      value: '392',
      title: t('blockhaven_stat_bosses'),
      caption: t('home_stats_this_month'),
    },
    {
      value: '8,421',
      title: t('blockhaven_stat_dungeons'),
      caption: t('home_stats_all_time'),
    },
  ])

  return { seasonNumber, statsCards, currentBoss, topPlayers }
}
