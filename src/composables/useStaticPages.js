import { computed } from 'vue'
import { useStaticStore } from '@/stores/static'

export function useStaticPages() {
  const staticStore = useStaticStore()

  const termsPage = computed(() =>
    staticStore.pages.find(page => page.is_terms === 1),
  )
  const privacyPage = computed(() =>
    staticStore.pages.find(page => page.is_privacy === 1),
  )
  const refundPage = computed(() =>
    staticStore.pages.find(page => page.slug?.toLowerCase().includes('refund')),
  )

  const regulationsPage = computed(() =>
    staticStore.pages.find(page =>
      page.slug?.toLowerCase().includes('regulations'),
    ),
  )

  const ensurePages = () => staticStore.ensurePages()

  const getPageUrl = page => {
    if (!page) return ''
    return page.slug ? `/${page.slug}` : `/static-page/${page.id}`
  }

  return {
    termsPage,
    privacyPage,
    refundPage,
    regulationsPage,
    ensurePages,
    getPageUrl,
    loading: computed(() => staticStore.pagesLoading),
    error: computed(() => staticStore.pagesError),
  }
}
