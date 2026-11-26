import { initializeLanguage } from '@/composables/initializePreferences'
import { useAuthStore } from '@/stores/session/auth'
import { useStaticStore } from '@/stores/static'
import { discardPendingAuthActionOutside } from '@/utils/pendingAuthAction'
import { createRouter, createWebHistory, loadRouteLocation } from 'vue-router'

const loadStaticPage = () => import('@/pages/StaticPage/StaticPage.vue')

// Global auth verification state
let authVerificationPromise = null

// Function to ensure auth verification happens only once per app lifecycle
const verifyAuth = () => {
  const authStore = useAuthStore()

  // If verification is already in progress, return the existing promise
  if (authVerificationPromise) {
    return authVerificationPromise
  }

  // Start verification and store the promise
  authVerificationPromise = authStore
    .checkAuth()
    .then(authenticated => {
      if (!authStore.authCheckedOnce && authStore.error)
        authVerificationPromise = null
      return authenticated
    })
    .catch(error => {
      console.error('Auth verification failed:', error)
      authVerificationPromise = null
      return false
    })

  return authVerificationPromise
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'HomePage',
      component: () => import('@/pages/HomePage/HomePage.vue'),
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/pages/LoginPage/LoginPage.vue'),
      meta: {
        guestOnly: true,
      },
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/pages/RegisterPage/RegisterPage.vue'),
      meta: {
        guestOnly: true,
      },
    },
    {
      path: '/forgot-password',
      name: 'ForgotPassword',
      component: () =>
        import('@/pages/ForgotPasswordPage/ForgotPasswordPage.vue'),
      meta: {
        guestOnly: true,
      },
    },
    {
      path: '/success-payment',
      name: 'SuccessPaymentPage',
      component: () =>
        import('@/pages/SuccessPaymentPage/SuccessPaymentPage.vue'),
    },
    {
      path: '/fail-payment',
      name: 'FailPaymentPage',
      component: () => import('@/pages/FailPaymentPage/FailPaymentPage.vue'),
    },
    {
      path: '/pending-payment',
      name: 'PendingPaymentPage',
      component: () =>
        import('@/pages/PendingPaymentPage/PendingPaymentPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/processing-payment',
      name: 'ProcessingPaymentPage',
      component: () =>
        import('@/pages/PendingPaymentPage/PendingPaymentPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/account',
      name: 'account',
      redirect: { name: 'account-profile' },
      component: () => import('@/pages/AccountPage/AccountPage.vue'),
      meta: {
        requiresAuth: true,
      },
      children: [
        {
          path: 'balance',
          name: 'account-balance',
          component: () =>
            import('@/pages/AccountPage/components/wallet/BalanceTab.vue'),
        },
        {
          path: 'profile',
          name: 'account-profile',
          component: () =>
            import('@/pages/AccountPage/components/profile/ProfileTab.vue'),
        },
        {
          path: 'order-history',
          name: 'account-order-history',
          component: () =>
            import(
              '@/pages/AccountPage/components/history/OrderHistoryTab.vue'
            ),
        },
        {
          path: 'transactions',
          name: 'account-transactions',
          component: () =>
            import(
              '@/pages/AccountPage/components/history/TransactionHistoryTab.vue'
            ),
        },
        {
          path: 'change-password',
          name: 'account-change-password',
          component: () =>
            import(
              '@/pages/AccountPage/components/security/ChangePasswordTab.vue'
            ),
        },
        {
          path: 'change-email',
          name: 'account-change-email',
          component: () =>
            import(
              '@/pages/AccountPage/components/security/ChangeEmailTab.vue'
            ),
        },
      ],
    },
    {
      path: '/email-verification',
      name: 'EmailVerificationPage',
      component: () =>
        import('@/pages/EmailVerificationPage/EmailVerificationPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/email/verify/success',
      name: 'EmailVerificationSuccessPage',
      component: () =>
        import('@/pages/EmailVerificationPage/EmailVerificationPage.vue'),
      props: { state: 'success' },
    },
    {
      path: '/email/verify/already-success',
      name: 'EmailVerificationAlreadySuccessPage',
      component: () =>
        import('@/pages/EmailVerificationPage/EmailVerificationPage.vue'),
      props: { state: 'verified' },
    },
    {
      path: '/reset-password-confirm',
      alias: '/reset-password',
      redirect: () => ({ name: 'ForgotPassword', query: {}, hash: '' }),
    },
    {
      path: '/shop',
      name: 'ProductListPage',
      component: () => import('@/pages/ProductListPage/ProductListPage.vue'),
    },
    {
      path: '/rules',
      name: 'RulesPage',
      component: () => import('@/pages/RulesPage/RulesPage.vue'),
    },
    {
      path: '/faq',
      name: 'FaqPage',
      component: () => import('@/pages/FaqPage/FaqPage.vue'),
    },
    {
      path: '/checkout',
      name: 'CheckoutPage',
      component: () => import('@/pages/CheckoutPage/CheckoutPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/lore',
      name: 'LorePage',
      component: loadStaticPage,
      props: { slug: 'lore' },
    },
    {
      path: '/:slug',
      name: 'StaticPageBySlug',
      component: loadStaticPage,
      props: route => ({ slug: route.params.slug }),
    },
    // Keep legacy ID-based route for backward compatibility
    {
      path: '/static-page/:id',
      name: 'StaticPage',
      component: loadStaticPage,
      props: route => ({ id: route.params.id }),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/pages/NotFoundPage/NotFoundPage.vue'),
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    // If returning to a saved position (e.g., using browser back/forward)
    if (savedPosition) {
      return savedPosition
    }

    if (to.hash) {
      return new Promise(resolve => {
        requestAnimationFrame(() => {
          const target = document.getElementById(to.hash.slice(1))
          if (!target) {
            resolve(false)
            return
          }
          const top =
            Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0
          const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
          ).matches
          resolve({
            el: target,
            top,
            behavior: reduceMotion ? 'auto' : 'smooth',
          })
        })
      })
    }

    // If only filter parameters changed but the route path remained the same,
    // prevent auto-scrolling except for page number changes
    if (to.path === from.path) {
      // Check if only the 'page' parameter changed
      const pageChanged = to.query.page !== from.query.page

      // Only scroll to top if the page parameter changed
      if (pageChanged) {
        return { top: 0 }
      } else {
        // Maintain current scroll position for other parameter changes
        return false
      }
    }

    // Default behavior for other navigation: scroll to top
    return { top: 0 }
  },
})

router.beforeEach(async (to, from) => {
  const authStore = useAuthStore()
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const guestOnly = to.matched.some(record => record.meta.guestOnly)

  const directEntry = from.name == null
  if (requiresAuth || guestOnly) {
    const hasSessionHint = localStorage.getItem('auth_session') === 'true'
    if (directEntry && hasSessionHint === requiresAuth)
      void loadRouteLocation(to).catch(() => {})
    await verifyAuth()
  } else if (directEntry) {
    void verifyAuth()
  }

  // Read the current state after any pending initial verification.
  const isAuthenticated = authStore.isAuthenticated

  if (requiresAuth && !isAuthenticated)
    return { name: 'Login', query: { redirect: to.fullPath } }
  if (guestOnly && isAuthenticated) return { name: 'HomePage' }

  if (to.name === 'StaticPageBySlug') {
    const staticStore = useStaticStore()
    await initializeLanguage()
    await staticStore.ensurePages()
    if (
      !staticStore.pagesError &&
      !staticStore.pages.some(page => page.slug === to.params.slug)
    ) {
      return {
        name: 'NotFound',
        params: { pathMatch: [to.params.slug] },
        query: to.query,
        hash: to.hash,
        replace: true,
      }
    }
  }
})

router.afterEach((to, _from, failure) => {
  if (!failure) discardPendingAuthActionOutside(to)
})

export default router
