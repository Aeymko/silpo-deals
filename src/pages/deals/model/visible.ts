import { refDebounced } from '@vueuse/core'
import { computed } from 'vue'
import { categoryOf } from '@/entities/category'
import { type Deal, deals, loadedQuery } from '@/entities/product'
import { selectedCategory } from '@/features/filter-category'
import { minDiscount } from '@/features/filter-discount'
import { matchesSearch, searchQuery, searchTerms } from '@/features/search-deals'
import { compareDeals, sortKey } from '@/features/sort-deals'
import { catalogMode } from '@/features/switch-mode'

export interface VisibleDealsOptions {
  search: string
  minDiscount: number
  category: string
  categoryOf: (sectionSlug: string) => string
  sortKey: string
}

export function selectVisibleDeals(list: readonly Deal[], options: VisibleDealsOptions): Deal[] {
  const terms = searchTerms(options.search)
  return list
    .filter(
      (deal) =>
        deal.discount >= options.minDiscount &&
        (!options.category || options.categoryOf(deal.section) === options.category) &&
        matchesSearch(deal, terms),
    )
    .sort(compareDeals(options.sortKey))
}

export function useVisibleDeals() {
  const search = refDebounced(searchQuery, 150)
  return computed(() => {
    // Until the other mode arrives, the products of the previous one must not pass for it.
    if (loadedQuery.value?.mode !== catalogMode.value) return []
    return selectVisibleDeals(deals.value, {
      search: search.value ?? '',
      // The threshold has no control among all products, where it would hide every regular price.
      minDiscount: catalogMode.value === 'promo' ? minDiscount.value : 0,
      category: selectedCategory.value,
      categoryOf,
      sortKey: sortKey.value,
    })
  })
}
