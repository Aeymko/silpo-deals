import { watchDebounced } from '@vueuse/core'
import { computed, onMounted, watch } from 'vue'
import { toast } from 'vue-sonner'
import { loadBranches } from '@/entities/branch'
import { loadCategories } from '@/entities/category'
import { loadCatalog, loadError, loadedQuery, loading } from '@/entities/product'
import { loadPromotionFacets } from '@/entities/promotion'
import { selectedPromotions } from '@/features/filter-promotion'
import { selectedBranchId } from '@/features/select-branch'
import { catalogMode } from '@/features/switch-mode'
import { inStockOnly } from '@/features/toggle-in-stock'
import type { ProductsQuery } from '@/shared/api/silpo'

const describeError = (error: unknown) => (error instanceof Error ? error.message : String(error))

/** Keeps the catalogue in sync with the filters that decide what to download. */
export function useDealsSync() {
  const query = computed<ProductsQuery>(() => {
    const base = { branchId: selectedBranchId.value, inStock: inStockOnly.value }
    return catalogMode.value === 'all'
      ? { mode: 'all', ...base }
      : { mode: 'promo', ...base, promotions: [...selectedPromotions.value].sort() }
  })

  let requestedMode = query.value.mode
  function load(options?: { force: boolean }) {
    requestedMode = query.value.mode
    return loadCatalog(query.value, options)
  }

  // Debounced so toggling several promotions in a row triggers a single download; a mode switches at once.
  watchDebounced(query, () => load(), { debounce: () => (query.value.mode === requestedMode ? 500 : 0) })

  /** The requested products, or a fresh copy of them, are still on their way. */
  const pending = computed(
    () =>
      !loadError.value &&
      (loading.value || JSON.stringify(query.value) !== JSON.stringify(loadedQuery.value)),
  )
  /** A download long enough to cover the page: the whole assortment, or the way back from it. */
  const blocking = computed(
    () =>
      loading.value &&
      (catalogMode.value === 'all' || (loadedQuery.value !== null && loadedQuery.value.mode !== 'promo')),
  )

  watch(
    selectedBranchId,
    (branchId) =>
      loadPromotionFacets(branchId).catch((error) =>
        toast.error('Не вдалося завантажити список акцій', { description: describeError(error) }),
      ),
    { immediate: true },
  )

  watch(loadError, (message) => {
    if (message) toast.error('Не вдалося завантажити товари', { description: message })
  })

  onMounted(() => {
    load()
    loadCategories().catch((error) =>
      toast.error('Не вдалося завантажити категорії', { description: describeError(error) }),
    )
    loadBranches().catch((error) =>
      toast.error('Не вдалося завантажити магазини', { description: describeError(error) }),
    )
  })

  return { pending, blocking, refresh: () => load({ force: true }) }
}
