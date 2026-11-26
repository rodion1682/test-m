<script setup>
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { HeaderProfileIcon } from '@/components/icons'
import BaseButton from '@/components/base/BaseButton.vue'
import { nextTick, ref, useId } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { Dropdown } from 'floating-vue'

defineProps({ email: { type: String, default: '' } })
const emit = defineEmits(['logout'])

const open = ref(false)
const trigger = ref(null)
const panel = ref(null)
const panelId = useId()
const canHover = useMediaQuery('(hover: hover) and (pointer: fine)')
let focusOnOpen = false

function openWithKeyboard() {
  if (open.value && panel.value) {
    panel.value.querySelector('a')?.focus()
  } else {
    focusOnOpen = true
    open.value = true
  }
}

async function focusKeyboardEntry() {
  if (!focusOnOpen) return
  focusOnOpen = false
  await nextTick()
  panel.value?.querySelector('a')?.focus()
}

function handleEscape() {
  focusOnOpen = false
  open.value = false
  trigger.value?.focus()
}

function handleLogout() {
  open.value = false
  emit('logout')
}
</script>

<template>
  <Dropdown
    theme="header-menu-theme"
    v-model:shown="open"
    :triggers="canHover ? ['hover', 'click'] : ['click']"
    :popper-triggers="canHover ? ['hover'] : []"
    placement="bottom-end"
    :distance="10"
    :flip="false"
    :overflow-padding="8"
    auto-boundary-max-size
    :container="false"
    :no-auto-focus="true"
    @apply-show="focusKeyboardEntry"
    :delay="{ show: 0, hide: 120 }"
  >
    <BaseButton
      variant="blockhaven"
      ref="trigger"
      type="button"
      class="!p-0"
      :aria-label="$t('blockhaven_my_profile')"
      :aria-expanded="open"
      :aria-controls="open ? panelId : undefined"
      @keydown.enter.prevent="openWithKeyboard"
      @keydown.space.prevent="openWithKeyboard"
      @keydown.down.prevent="openWithKeyboard"
      @keydown.esc="handleEscape"
    >
      <SvgIcon :icon="HeaderProfileIcon" class="size-5" inherit-color />
    </BaseButton>

    <template #popper>
      <div
        :id="panelId"
        ref="panel"
        class="profile-panel"
        @keydown.esc="handleEscape"
      >
        <p v-if="email" :title="email">{{ email }}</p>
        <RouterLink :to="{ name: 'account-profile' }" @click="open = false">{{
          $t('Profile')
        }}</RouterLink>
        <RouterLink :to="{ name: 'account-balance' }" @click="open = false">{{
          $t('Wallet')
        }}</RouterLink>
        <RouterLink
          :to="{ name: 'account-order-history' }"
          @click="open = false"
          >{{ $t('Orders') }}</RouterLink
        >
        <RouterLink
          :to="{ name: 'account-transactions' }"
          @click="open = false"
          >{{ $t('Transactions') }}</RouterLink
        >
        <BaseButton variant="plain" type="button" @click="handleLogout">{{
          $t('Logout')
        }}</BaseButton>
      </div>
    </template>
  </Dropdown>
</template>

<style scoped>
.profile-panel {
  width: 220px;
  max-height: inherit;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  border: 1px solid var(--bh-border);
  border-radius: 13px;
  padding: 6px;
  background: var(--bh-panel);
  color: var(--bh-text);
  box-shadow: 0 10px 28px rgb(0 0 0 / 35%);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
}

.profile-panel > * {
  display: block;
  width: 100%;
  border-radius: 8px;
  padding: 10px;
  text-align: start;
}

.profile-panel p {
  overflow: hidden;
  color: var(--bh-accent);
  text-overflow: ellipsis;
}

.profile-panel :is(a, button):hover {
  background: rgb(255 255 255 / 8%);
}

.profile-panel :focus-visible {
  outline: 2px solid var(--bh-accent);
  outline-offset: -2px;
}

:global(.v-popper--theme-header-menu-theme .v-popper__arrow-container) {
  display: none;
}
</style>
