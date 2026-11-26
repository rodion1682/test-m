<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import { nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/session/auth'
import HeaderNavigation from './HeaderNavigation/HeaderNavigation.vue'
import HeaderLanguage from './HeaderLanguage.vue'
import CurrencySelector from './CurrencySelector.vue'

defineProps({ isOpen: Boolean, showPreferences: Boolean })
const emit = defineEmits(['close', 'contact'])

const route = useRoute()
const auth = useAuthStore()

function disableLayer(layer) {
  layer.inert = true
}

async function handleContact() {
  emit('close')
  await nextTick()
  emit('contact')
}
</script>

<template>
  <Transition name="mobile-menu" @before-leave="disableLayer">
    <div v-if="isOpen" class="mobile-menu-layer">
      <div class="menu-backdrop" aria-hidden="true" @click="emit('close')" />

      <section
        id="blockhaven-mobile-menu"
        class="menu-panel"
        :aria-label="$t('blockhaven_primary_navigation')"
      >
        <HeaderNavigation @navigate="emit('close')" @contact="handleContact" />

        <div v-if="showPreferences" class="menu-options">
          <HeaderLanguage menu />
          <CurrencySelector menu container="#blockhaven-mobile-menu" />
        </div>

        <div
          v-if="showPreferences && !auth.isAuthenticated"
          class="menu-actions"
        >
          <BaseButton
            as="RouterLink"
            variant="blockhaven"
            :to="{ name: 'Login', query: { redirect: route.fullPath } }"
            @click="emit('close')"
          >
            {{ $t('blockhaven_log_in') }}
          </BaseButton>
          <BaseButton
            as="RouterLink"
            variant="blockhaven-accent"
            :to="{ name: 'Register', query: { redirect: route.fullPath } }"
            @click="emit('close')"
          >
            {{ $t('Register') }}
          </BaseButton>
        </div>
      </section>
    </div>
  </Transition>
</template>

<style scoped>
.mobile-menu-layer {
  position: absolute;
  inset: 100% 0 auto;
  height: calc(100dvh - var(--bh-header-height));
}

.menu-backdrop {
  position: absolute;
  inset: 0;
  background: rgb(0 0 0 / 65%);
}

.menu-panel {
  position: absolute;
  inset: 0 0 0 auto;
  width: min(100%, 460px);
  padding: 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--bh-bg);
  color: var(--bh-text);
}

.menu-options,
.menu-actions {
  display: grid;
  gap: 10px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--bh-border);
}

@media (prefers-reduced-motion: no-preference) {
  .mobile-menu-enter-active,
  .mobile-menu-leave-active {
    transition: opacity 0.3s ease;
  }

  .mobile-menu-enter-active .menu-panel,
  .mobile-menu-leave-active .menu-panel {
    transition: clip-path 0.3s ease;
  }

  .mobile-menu-enter-from,
  .mobile-menu-leave-to {
    opacity: 0;
  }

  .menu-panel {
    clip-path: inset(0);
  }

  .mobile-menu-enter-from .menu-panel,
  .mobile-menu-leave-to .menu-panel {
    clip-path: inset(0 0 100% 0);
  }
}
</style>
