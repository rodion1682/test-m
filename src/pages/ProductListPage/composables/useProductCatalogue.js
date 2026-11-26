import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import {
  initializeLanguage,
  initializePreferences,
} from '@/composables/initializePreferences'
import { useCurrencyStore } from '@/stores/preferences/currency'
import { useLanguageStore } from '@/stores/preferences/language'
import { useProductStore } from '../stores/product'
import { mapCatalogueItem, sortCatalogueItems } from '../utils/catalogueItems'

export const productsPerPage = 8
const sortValues = ['asc', 'desc', 'rating']

function queryText(value) {
  return typeof value === 'string' ? value : ''
}

export function useProductCatalogue() {
  const { t } = useI18n()
  const router = useRouter()
  const route = useRoute()
  const products = useProductStore()
  const language = useLanguageStore()
  const currency = useCurrencyStore()

  const categoryId = computed(() => queryText(route.query.category) || 'packs')
  const isPacks = computed(() => categoryId.value === 'packs')
  const sort = computed(() =>
    sortValues.includes(route.query.sort) ? route.query.sort : 'asc',
  )
  const search = computed(() => queryText(route.query.search).trim())
  const searchDraft = ref(search.value)
  const loadedCategory = ref('')
  const listRetry = ref(0)
  const categoryRetry = ref(0)
  const languageReady = ref(false)
  const preferencesReady = ref(false)
  const loading = computed(() => !preferencesReady.value || products.loading)

  void initializeLanguage().then(() => {
    languageReady.value = true
  })
  void initializePreferences().then(() => {
    preferencesReady.value = true
  })

  let searchTimer

  const categories = computed(() => [
    { id: 'packs', title: t('product_list_category_packs') },
    ...products.categories.filter(
      category => category && category.id != null && category.title,
    ),
  ])
  const categoryTitle = computed(
    () =>
      categories.value.find(
        category => String(category.id) === categoryId.value,
      )?.title || t('product_list_items'),
  )
  const items = computed(() => {
    const source = isPacks.value ? products.packs : products.products
    const mapped = source.filter(Boolean).map(item => mapCatalogueItem(item, t))
    const term = search.value.toLowerCase()
    const visible =
      isPacks.value && term
        ? mapped.filter(
            item =>
              item.name.toLowerCase().includes(term) ||
              item.description.toLowerCase().includes(term),
          )
        : mapped
    return sortCatalogueItems(visible, sort.value)
  })
  const requestedPage = computed(() =>
    Math.max(1, Number.parseInt(route.query.page, 10) || 1),
  )
  const totalPages = computed(() =>
    Math.max(1, Math.ceil(items.value.length / productsPerPage)),
  )
  const page = computed(() => Math.min(requestedPage.value, totalPages.value))
  const pageItems = computed(() => {
    const start = (page.value - 1) * productsPerPage
    return items.value.slice(start, start + productsPerPage)
  })
  const selectedProduct = computed(() => {
    const id = queryText(route.query.product)
    if (!id || loadedCategory.value !== categoryId.value || products.error)
      return null
    return items.value.find(item => String(item.id) === id) || null
  })

  watch(
    [languageReady, () => language.currentLanguageId, categoryRetry],
    ([ready], _, onCleanup) => {
      if (!ready) return
      const request = new AbortController()
      onCleanup(() => request.abort())
      void products.fetchCategories(request.signal)
    },
    { immediate: true },
  )

  watch(
    [
      preferencesReady,
      categoryId,
      sort,
      search,
      () => language.currentLanguageId,
      () => currency.currentCurrencyCode,
      listRetry,
    ],
    async ([ready], _, onCleanup) => {
      if (!ready) return
      const request = new AbortController()
      onCleanup(() => request.abort())
      const currentCategory = categoryId.value
      const term = search.value || undefined
      if (isPacks.value) {
        await products.fetchPacks(request.signal, sort.value, term)
      } else {
        const id = /^\d+$/.test(currentCategory) ? currentCategory : undefined
        await products.fetchProducts(id, request.signal, sort.value, term)
      }
      if (!request.signal.aborted) loadedCategory.value = currentCategory
    },
    { immediate: true },
  )

  watch([search, categoryId, sort], ([value]) => {
    clearTimeout(searchTimer)
    searchDraft.value = value
  })
  watch([requestedPage, totalPages, loading], () => {
    if (
      !loading.value &&
      !products.error &&
      requestedPage.value > totalPages.value
    ) {
      void updateQuery({ page: page.value }, true)
    }
  })
  onUnmounted(() => clearTimeout(searchTimer))

  function updateQuery(changes, replace = false) {
    const location = {
      name: 'ProductListPage',
      query: { ...route.query, ...changes },
    }
    return replace ? router.replace(location) : router.push(location)
  }

  function selectCategory(id) {
    clearTimeout(searchTimer)
    return updateQuery({
      category: String(id),
      page: 1,
      product: undefined,
      search: searchDraft.value.trim() || undefined,
    })
  }

  function selectSort(value) {
    if (!sortValues.includes(value)) return
    clearTimeout(searchTimer)
    return updateQuery(
      { sort: value, page: 1, search: searchDraft.value.trim() || undefined },
      true,
    )
  }

  function updateSearch(value) {
    searchDraft.value = value
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      void updateQuery(
        { search: value.trim() || undefined, page: 1, product: undefined },
        true,
      )
    }, 300)
  }

  return {
    categories,
    categoryId,
    categoryTitle,
    isPacks,
    items,
    pageItems,
    page,
    totalPages,
    selectedProduct,
    sort,
    searchDraft,
    products,
    loading,
    selectCategory,
    selectSort,
    updateSearch,
    selectPage: value => updateQuery({ page: value }),
    openProduct: item => updateQuery({ product: item.id }),
    closeProduct: () => updateQuery({ product: undefined }),
    retryList: () => {
      listRetry.value += 1
    },
    retryCategories: () => {
      categoryRetry.value += 1
    },
  }
}
