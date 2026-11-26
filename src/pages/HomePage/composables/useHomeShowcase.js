import { computed } from 'vue'
import { useSettingsStore } from '@/stores/preferences/settings'

const THREE_DAYS_MS = 72 * 60 * 60 * 1000
const DEFAULT_SEASON_START = '2026-01-01T00:00:00Z'

const topPlayerNames = [
  'OmegaTactician',
  'ShadowHunter',
  'BlockBuilder',
  'CreeperSlayer',
  'DiamondMiner',
  'NetherKing',
  'EnderScout',
  'RedstoneGenius',
  'PvPMaster',
  'SurvivalPro',
  'IronGolem',
  'ZombieWarden',
  'WitherBlade',
  'BlazeRunner',
  'GhastWhisper',
  'VoidRider',
  'CoreSentinel',
  'FrostWolf',
  'LavaSmith',
  'SkyRanger',
  'NightAegis',
  'RuneForge',
  'SoulMiner',
  'ArcaneDrifter',
  'StormWarden',
  'MagmaKnight',
  'EchoStrider',
  'ObsidianFox',
  'DawnSeeker',
  'DuskReaper',
  'PixelNomad',
  'CubeRaider',
  'ElytraAce',
  'EndShard',
  'PortalKeeper',
  'QuartzSage',
  'BastionGuard',
  'CanyonGhost',
  'BiomeWalker',
  'DeepCaver',
  'TrialKeeper',
  'DungeonHawk',
  'RaidCaller',
  'BeaconPilot',
  'ShardHunter',
  'MoonCrafter',
  'SunBreaker',
  'CoalPhantom',
  'SkullTamer',
  'WispTracer',
]

const trends = ['up', 'down', 'stable']

const seededRandom = seed => {
  const value = Math.sin(seed) * 10000
  return value - Math.floor(value)
}

const get72hEpoch = date => Math.floor(date.getTime() / THREE_DAYS_MS)

export const useHomeShowcase = () => {
  const settingsStore = useSettingsStore()

  const currentSeason = computed(() => {
    const now = new Date()
    const seasonStart = new Date(
      import.meta.env.VITE_SEASON_START || DEFAULT_SEASON_START,
    )

    if (Number.isNaN(seasonStart.getTime()) || now < seasonStart) {
      return 1
    }

    const monthsDiff =
      (now.getFullYear() - seasonStart.getFullYear()) * 12 +
      (now.getMonth() - seasonStart.getMonth())

    return Math.floor(monthsDiff / 3) + 1
  })

  const currentBoss = computed(() => {
    const now = new Date()
    const configuredBoss = settingsStore.settings?.boss_of_month || null
    const name = String(configuredBoss?.name || '').trim()
    const description = String(configuredBoss?.description || '').trim()
    const image = String(
      configuredBoss?.image_url || configuredBoss?.image || '',
    ).trim()

    // Boss section is content-managed from admin; hide section when data is empty.
    if (!name || !description || !image) {
      return null
    }

    const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    const daysLeft = Math.max(
      1,
      Math.ceil(
        (nextMonthStart.getTime() - now.getTime()) / (24 * 60 * 60 * 1000),
      ),
    )

    return {
      title: name,
      description,
      image,
      daysLeft,
      rotationDays: new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
      ).getDate(),
      rotationElapsed: now.getDate() - 1,
    }
  })

  const topPlayers = computed(() => {
    const epoch = get72hEpoch(new Date())
    const usedIndexes = new Set()
    const players = []

    for (let i = 0; i < 10; i += 1) {
      const seedBase = epoch * 100 + i
      let nameIndex = Math.floor(
        seededRandom(seedBase + 1) * topPlayerNames.length,
      )
      while (usedIndexes.has(nameIndex)) {
        nameIndex = (nameIndex + 1) % topPlayerNames.length
      }
      usedIndexes.add(nameIndex)

      const trend =
        trends[Math.floor(seededRandom(seedBase + 3) * trends.length)]
      const rank = i + 1

      players.push({
        rank,
        name: topPlayerNames[nameIndex],
        trend,
      })
    }

    return players
  })

  return {
    currentSeason,
    currentBoss,
    topPlayers,
  }
}
