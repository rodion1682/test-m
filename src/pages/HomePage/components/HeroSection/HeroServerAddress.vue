<script setup>
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { HeroCopyIcon } from '@/components/icons'
import BaseButton from '@/components/base/BaseButton.vue'

defineProps({
  address: { type: String, default: '' },
  loading: Boolean,
  error: Boolean,
})

defineEmits(['copy', 'retry'])
</script>

<template>
  <div class="server-address">
    <span class="server-label">{{ $t('home_hero_play_label') }}</span>
    <template v-if="address">
      <span class="server-host" :title="address">{{ address }}</span>
      <BaseButton
        variant="plain"
        type="button"
        class="server-action"
        :aria-label="$t('home_hero_copy_address')"
        @click="$emit('copy')"
      >
        <SvgIcon
          :icon="HeroCopyIcon"
          class="size-[18px] text-[var(--hero-accent)]"
          inherit-color
        />
      </BaseButton>
    </template>
    <template v-else-if="loading">
      <span role="status">
        <span class="sr-only">{{ $t('home_hero_address_loading') }}</span>
        <span class="server-skeleton" aria-hidden="true" />
      </span>
      <span aria-hidden="true" class="server-skeleton server-skeleton-button" />
    </template>
    <template v-else>
      <span class="server-status" role="status">{{
        $t('home_hero_address_unavailable')
      }}</span>
      <BaseButton
        variant="plain"
        v-if="error"
        type="button"
        class="server-action server-retry"
        @click="$emit('retry')"
      >
        {{ $t('home_hero_address_retry') }}
      </BaseButton>
    </template>
  </div>
</template>

<style scoped>
.server-address {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  width: min(100%, 297px);
  min-height: 60px;
  padding: 6px 8px 6px 16px;
  border: 1px solid rgb(255 255 255 / 12%);
  border-radius: 14px;
  background: rgb(255 255 255 / 5%);
  box-shadow: 0 4px rgb(0 0 0 / 35%);
}

.server-label {
  color: #8b85ad;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.55;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.server-host,
.server-status {
  font-size: 17px;
  font-weight: 600;
  line-height: 1.55;
}

.server-host {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.server-status {
  color: var(--hero-muted);
  font-size: 14px;
  overflow-wrap: anywhere;
}

.server-action {
  display: grid;
  place-items: center;
  min-width: 44px;
  min-height: 44px;
  border-radius: 10px;
  background: rgb(255 255 255 / 7%);
}

.server-action:hover {
  background: rgb(255 255 255 / 14%);
}
.server-action:focus-visible {
  outline: 2px solid var(--hero-accent);
  outline-offset: 2px;
}

.server-retry {
  padding-inline: 8px;
  color: var(--hero-accent);
  font-size: 14px;
  font-weight: 600;
}

.server-skeleton {
  display: block;
  height: 16px;
  border-radius: 6px;
  background: rgb(255 255 255 / 12%);
}

.server-skeleton-button {
  width: 44px;
  height: 44px;
  border-radius: 10px;
}
@media (min-width: 360px) {
  .server-address {
    padding-left: 18px;
  }

  .server-label {
    margin-right: 4px;
  }
}
</style>
