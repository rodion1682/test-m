<script setup>
import { computed } from 'vue'
import { useSettingsStore } from '@/stores/preferences/settings'
import BlockHavenBrand from '@/components/brand/BlockHavenBrand.vue'
import FooterNavigation from './FooterNavigation.vue'
import FooterPaymentMarks from './FooterPaymentMarks.vue'

defineEmits(['contact'])

const settings = useSettingsStore()

const year = new Date().getFullYear()
const requisites = computed(() =>
  (settings.requisites || '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean),
)
const server = computed(() => {
  const rawHost = settings.settings?.game_server?.host
  const host = typeof rawHost === 'string' ? rawHost.trim() : ''
  const port = settings.settings?.game_server?.port
  if (!host) return ''
  if (!port || /^\[.*\]:\d+$/.test(host) || /^[^:]+:\d+$/.test(host))
    return host
  return host.includes(':') && !host.startsWith('[')
    ? `[${host}]:${port}`
    : `${host}:${port}`
})
</script>

<template>
  <footer class="bh-footer">
    <div class="bh-shell">
      <div class="footer-top">
        <div class="brand-details">
          <BlockHavenBrand />
          <p>{{ $t('blockhaven_footer_disclaimer') }}</p>
          <address v-if="settings.supportEmail || requisites.length">
            <a
              v-if="settings.supportEmail"
              :href="`mailto:${settings.supportEmail}`"
              >{{ settings.supportEmail }}</a
            >
            <p v-for="(line, index) in requisites" :key="index">{{ line }}</p>
          </address>
        </div>
        <FooterNavigation @contact="$emit('contact', $event)" />
      </div>

      <div class="footer-bottom">
        <p>
          {{ settings.copyright || $t('blockhaven_footer_rights', { year }) }}
        </p>
        <p v-if="server">{{ $t('blockhaven_footer_server', { server }) }}</p>
        <FooterPaymentMarks />
      </div>
    </div>
  </footer>
</template>

<style scoped>
.bh-footer {
  border-top: 1px solid var(--bh-border);
  padding-block: 40px 34px;
  background: #090717;
  color: var(--bh-subtle);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.footer-top,
.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 24px 36px;
}
.brand-details {
  max-width: 460px;
}

.brand-details > p,
address {
  margin-top: 16px;
}
address {
  color: var(--bh-muted);
  font-style: normal;
}

.footer-bottom {
  align-items: center;
  margin-top: 36px;
  border-top: 1px solid var(--bh-border);
  padding-top: 24px;
}
.footer-bottom p:nth-child(2) {
  max-width: 620px;
  font-size: 13px;
}

address a:hover {
  text-decoration: underline;
}

@media (min-width: 1280px) {
  .bh-footer {
    padding-block-start: 57px;
  }
}
</style>
