import { computed, ref } from 'vue'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/session/auth'
import { useCartStore } from '@/stores/commerce/cart'
import { useAuthorizedAction } from '@/composables/useAuthorizedAction'

export function useCatalogueCart(isPacks) {
  const app = useAppStore()
  const auth = useAuthStore()
  const cart = useCartStore()
  const { runAuthorizedAction } = useAuthorizedAction()
  const writingCart = ref(false)
  const itemType = computed(() => (isPacks.value ? 'pack' : 'product'))
  const waitingForSavedCart = computed(
    () =>
      auth.isAuthenticated &&
      app.isLoading &&
      !cart.loadedCurrency &&
      !cart.error,
  )
  const cartActionPending = computed(
    () =>
      auth.isLoading ||
      auth.continuingAction ||
      waitingForSavedCart.value ||
      cart.loading ||
      writingCart.value,
  )

  function getCartQuantity(item) {
    if (!item || !auth.isAuthenticated) return 0
    return cart.itemQuantity(item.id, itemType.value)
  }

  async function handleCartAction(item, quantity = 1) {
    if (!item || cartActionPending.value) return

    const id = Number(item.id)
    const type = itemType.value
    const count = Math.max(1, Math.floor(Number(quantity)) || 1)
    const action = getCartQuantity(item)
      ? { kind: 'removeFromCart', id, type }
      : { kind: 'addToCart', id, count, type }

    writingCart.value = true
    try {
      await runAuthorizedAction(action)
    } finally {
      writingCart.value = false
    }
  }

  return { cartActionPending, getCartQuantity, handleCartAction }
}
