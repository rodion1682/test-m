<script setup>
import BaseButton from '@/components/base/BaseButton.vue'
import { defineAsyncComponent, nextTick, ref, watch } from 'vue'
import { useEventListener, useMediaQuery } from '@vueuse/core'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/session/auth'
import { useCartStore } from '@/stores/commerce/cart'
import { useToast } from '@/composables/useToast'
import { useI18n } from 'vue-i18n'
import BlockHavenBrand from '@/components/brand/BlockHavenBrand.vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { MenuBurgerIcon } from '@/components/icons'
import MobileMenu from './MobileMenu.vue'
import CurrencySelector from './CurrencySelector.vue'
import HeaderNavigation from './HeaderNavigation/HeaderNavigation.vue'
import HeaderLanguage from './HeaderLanguage.vue'
import HeaderAccount from './HeaderAccount.vue'

const CartDrawer = defineAsyncComponent(
  () => import('@/components/cart/CartDrawer.vue'),
)

const emit = defineEmits(['contact'])

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const toast = useToast()
const { t } = useI18n()
const menuOpen = defineModel('menuOpen', { type: Boolean, default: false })
const menuToggle = ref(null)
const cartOpen = ref(false)
const hasOpenedCart = ref(false)
const headerRow = ref(null)
const showNavigation = useMediaQuery('(min-width: 1280px)')
const showPreferences = useMediaQuery('(min-width: 768px)')

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
    cartOpen.value = false
  },
)

watch(
  () => auth.isAuthenticated,
  signedIn => {
    if (!signedIn) cartOpen.value = false
  },
)

watch(showNavigation, async visible => {
  if (!visible || !menuOpen.value) return
  menuOpen.value = false
  await nextTick()
  headerRow.value?.querySelector('nav a')?.focus({ preventScroll: true })
})

useEventListener(headerRow, 'click', handleHeaderAction)
useEventListener(headerRow, 'keydown', event => {
  if (['Enter', ' ', 'ArrowUp', 'ArrowDown'].includes(event.key))
    handleHeaderAction(event)
})

function closeMenu() {
  menuOpen.value = false
  menuToggle.value?.focus({ preventScroll: true })
}

function handleMenuEscape(event) {
  if (!menuOpen.value || event.defaultPrevented) return
  event.preventDefault()
  closeMenu()
}

function handleHeaderAction(event) {
  if (!menuOpen.value) return
  const control = event.target.closest('a[href], button')
  if (control && !control.matches('.menu-toggle')) menuOpen.value = false
}

function handleCart() {
  if (!auth.isAuthenticated) return

  menuOpen.value = false
  hasOpenedCart.value = true
  cartOpen.value = true
  if (cart.loadedCurrency === null && !cart.loading && !cart.loadError)
    void cart.fetchCart()
}

function handleContact() {
  menuOpen.value = false
  emit('contact')
}

async function handleLogout() {
  menuOpen.value = false
  if (!auth.isAuthenticated || auth.isLoading) return
  try {
    await auth.logout()
    if (route.meta.requiresAuth) await router.replace({ name: 'HomePage' })
  } catch {
    toast.error(t('logout_failed'))
  }
}
</script>

<template>
  <header
    class="bh-header sticky top-0 z-50"
    :class="{ 'menu-open': menuOpen }"
    @keydown.esc="handleMenuEscape"
  >
    <div ref="headerRow" class="bh-shell header-row">
      <BlockHavenBrand variant="responsive" />
      <HeaderNavigation v-if="showNavigation" @contact="handleContact" />
      <div class="header-controls">
        <template v-if="showPreferences">
          <CurrencySelector :triggers="showNavigation ? ['hover'] : []" />
          <HeaderLanguage :hover="showNavigation" />
        </template>
        <HeaderAccount
          v-if="auth.isAuthenticated || showPreferences"
          @open-cart="handleCart"
          @logout="handleLogout"
        />
        <BaseButton
          v-if="!showNavigation"
          ref="menuToggle"
          variant="blockhaven"
          class="menu-toggle !p-0"
          :aria-label="
            $t(menuOpen ? 'navigation_menu_close' : 'navigation_menu_open')
          "
          :aria-expanded="menuOpen"
          :aria-controls="menuOpen ? 'blockhaven-mobile-menu' : undefined"
          @click="menuOpen = !menuOpen"
        >
          <SvgIcon :icon="MenuBurgerIcon" class="size-5" inherit-color />
        </BaseButton>
      </div>
    </div>

    <MobileMenu
      :is-open="menuOpen"
      :show-preferences="!showPreferences"
      @close="closeMenu"
      @contact="handleContact"
    />
    <CartDrawer
      v-if="hasOpenedCart"
      :show="cartOpen"
      @close="cartOpen = false"
    />
  </header>
</template>

<style scoped>
.bh-header {
  --bh-header-height: 72px;
  background: rgb(12 10 29 / 95%);
  color: var(--bh-text);
  font-size: 15px;
  font-weight: 400;
  line-height: 1.5;
}

.bh-header.menu-open {
  z-index: 60;
}

.header-row {
  display: flex;
  min-height: var(--bh-header-height);
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}

.header-controls {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 4px;
}

.menu-toggle {
  flex: none;
}

.menu-toggle :deep(.menu-icon-top),
.menu-toggle :deep(.menu-icon-bottom) {
  transform-origin: center;
  transform-box: fill-box;
}

.menu-toggle[aria-expanded='true'] :deep(.menu-icon-top) {
  transform: translateY(8.75px) rotate(45deg);
}

.menu-toggle[aria-expanded='true'] :deep(.menu-icon-middle) {
  opacity: 0;
}

.menu-toggle[aria-expanded='true'] :deep(.menu-icon-bottom) {
  transform: translateY(-8.75px) rotate(-45deg);
}

@media (prefers-reduced-motion: no-preference) {
  .menu-toggle :deep(.menu-icon-top),
  .menu-toggle :deep(.menu-icon-bottom) {
    transition: transform 0.3s ease;
  }

  .menu-toggle :deep(.menu-icon-middle) {
    transition: opacity 0.3s ease;
  }
}

@media (min-width: 768px) {
  .header-controls {
    gap: 10px;
  }
}

@media (min-width: 1280px) {
  .bh-header {
    --bh-header-height: 90px;
  }

  .header-row {
    gap: 10px;
  }
}
</style>
