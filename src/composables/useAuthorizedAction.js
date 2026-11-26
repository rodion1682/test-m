import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/session/auth'
import { useCartStore } from '@/stores/commerce/cart'
import { useToast } from '@/composables/useToast'
import { useCartToastMessage } from '@/composables/useCartToastMessage'
import {
  clearPendingAuthAction,
  getAuthReturnPath,
  getPendingAuthAction,
  stageAuthAction,
} from '@/utils/pendingAuthAction'

export function useAuthorizedAction() {
  const router = useRouter()
  const auth = useAuthStore()
  const toast = useToast()
  const { getCartToastMessage } = useCartToastMessage()

  async function execute(action) {
    const cart = useCartStore()
    if (action.kind === 'removeFromCart') {
      return cart.removeFromCart(action.id, action.type)
    }
    if (action.kind === 'addToCart') {
      return cart.addToCart(action.id, action.count, action.type)
    }
  }

  function announce(result) {
    const message = getCartToastMessage(result)
    if (result.success) toast.success(message)
    else toast.error(message)
  }

  async function askToSignIn(source, action) {
    const returnTo = source.fullPath
    stageAuthAction(returnTo, action)
    const failure = await router.push({
      name: 'Login',
      query: { redirect: returnTo },
    })
    if (failure) clearPendingAuthAction()
  }

  async function runAuthorizedAction(action) {
    if (auth.isLoading || auth.continuingAction) return
    const source = router.currentRoute.value
    if (!auth.isAuthenticated) return askToSignIn(source, action)

    const result = await execute(action)
    if (result.requiresSignIn && router.currentRoute.value === source) {
      return askToSignIn(source, action)
    }
    announce(result)
  }

  async function finishAuthentication(source) {
    if (router.currentRoute.value !== source) return
    const returnTo = getAuthReturnPath(source.query.redirect)
    const destination =
      returnTo && !router.resolve(returnTo).meta.guestOnly
        ? returnTo
        : { name: 'account' }
    const pending = getPendingAuthAction(source)
    if (!pending) return router.replace(destination)

    clearPendingAuthAction()
    auth.continuingAction = true
    try {
      await router.replace(destination)
      if (router.currentRoute.value.fullPath !== pending.returnTo) return
      // Load the saved cart before applying the pending change.
      if (!(await useCartStore().fetchCart())) {
        const code =
          pending.action.kind === 'removeFromCart'
            ? 'cart_error_remove'
            : 'cart_error_add'
        announce({ success: false, code })
        return
      }
      if (auth.isAuthenticated) announce(await execute(pending.action))
    } finally {
      auth.continuingAction = false
    }
  }

  return { runAuthorizedAction, finishAuthentication }
}
