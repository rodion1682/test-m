import { useI18n } from 'vue-i18n'

export function useCartToastMessage() {
  const { t } = useI18n()

  const fromCode = code => {
    switch (code) {
      case 'cart_item_added':
        return t('cart_item_added')
      case 'cart_item_removed':
        return t('cart_item_removed')
      case 'cart_cleared':
        return t('cart_cleared')
      case 'cart_error_add':
        return t('cart_error_add')
      case 'cart_error_remove':
        return t('cart_error_remove')
      case 'cart_error_clear':
        return t('cart_error_clear')
      case 'order_processed_successfully':
        return t('order_processed_successfully')
      case 'order_processing_failed':
        return t('order_processing_failed')
      default:
        return ''
    }
  }

  const getCartToastMessage = result => {
    if (!result) return ''
    if (typeof result.message === 'string' && result.message.trim()) {
      return result.message
    }
    if (typeof result.code === 'string' && result.code.trim()) {
      return fromCode(result.code)
    }
    return ''
  }

  return { getCartToastMessage }
}
