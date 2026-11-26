<script setup>
import { defineAsyncComponent, ref, watch } from 'vue'
import CatalogueCategories from './components/CatalogueCategories.vue'
import CatalogueControls from './components/CatalogueControls.vue'
import CatalogueGrid from './components/CatalogueGrid.vue'
import BasePagination from '@/components/base/BasePagination.vue'
import { useCatalogueCart } from './composables/useCatalogueCart'
import { useProductCatalogue } from './composables/useProductCatalogue'

const ProductDetailsModal = defineAsyncComponent(
  () => import('./components/ProductDetailsModal/ProductDetailsModal.vue'),
)

const {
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
  selectPage,
  openProduct,
  closeProduct,
  retryList,
  retryCategories,
} = useProductCatalogue()
const { cartActionPending, getCartQuantity, handleCartAction } =
  useCatalogueCart(isPacks)
const hasOpenedDetails = ref(false)
watch(
  selectedProduct,
  product => {
    if (product) hasOpenedDetails.value = true
  },
  { immediate: true },
)
</script>

<template>
  <div class="shop">
    <div class="bh-shell">
      <CatalogueControls
        :search="searchDraft"
        :sort="sort"
        @search="updateSearch"
        @sort="selectSort"
      />
      <CatalogueCategories
        :categories="categories"
        :category="categoryId"
        :categories-error="products.categoriesError"
        @category="selectCategory"
        @retry="retryCategories"
      />

      <section class="results" aria-labelledby="catalogue-title">
        <div class="results-header">
          <h2 id="catalogue-title">{{ categoryTitle }}</h2>
          <p v-if="!loading && !products.error" role="status">
            {{
              $t('product_list_item_count', items.length, {
                named: { count: items.length },
              })
            }}
          </p>
        </div>
        <CatalogueGrid
          :items="pageItems"
          :cart-action-pending="cartActionPending"
          :get-cart-quantity="getCartQuantity"
          :loading="loading"
          :error="products.error"
          @open="openProduct"
          @cart-action="handleCartAction"
          @retry="retryList"
        />
        <BasePagination
          :label="$t('product_list_pagination')"
          v-if="!loading && !products.error && totalPages > 1"
          :page="page"
          :pages="totalPages"
          @page="selectPage"
        />
      </section>
    </div>
    <ProductDetailsModal
      v-if="hasOpenedDetails"
      :product="selectedProduct"
      :category="categoryTitle"
      :is-packs-category="isPacks"
      :cart-action-pending="cartActionPending"
      :cart-quantity="getCartQuantity(selectedProduct)"
      @close="closeProduct"
      @cart-action="handleCartAction(selectedProduct, $event)"
    />
  </div>
</template>

<style scoped>
.shop {
  min-height: 70vh;
  padding-block: 24px 64px;
  background: radial-gradient(
      ellipse 320px 440px at right top,
      rgb(132 92 255 / 30%),
      transparent
    ),
    var(--bh-bg);
  color: var(--bh-text);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.55;
}

.shop :deep(:focus-visible) {
  outline: 2px solid var(--bh-accent);
  outline-offset: 3px;
}

.results {
  margin-top: 32px;
}
.results-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  margin-bottom: 20px;
}
.results-header h2 {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.04em;
  overflow-wrap: anywhere;
}
.results-header p {
  color: var(--bh-subtle);
  font-size: 15px;
}

@media (min-width: 960px) {
  .shop {
    padding-block: 16px 112px;
    background: radial-gradient(
        ellipse 432px 442px at 80% 440px,
        rgb(132 92 255 / 30%),
        transparent
      ),
      var(--bh-bg);
  }

  .results {
    margin-top: 36px;
  }
  .results-header {
    margin-bottom: 28px;
  }
  .results-header h2 {
    font-size: 30px;
  }
}
</style>
