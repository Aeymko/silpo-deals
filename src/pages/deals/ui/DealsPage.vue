<script setup lang="ts">
import { watch } from 'vue'
import { selectedCategory } from '@/features/filter-category'
import { sortKey } from '@/features/sort-deals'
import { catalogMode } from '@/features/switch-mode'
import { AppHeader } from '@/widgets/app-header'
import { CatalogPreloader } from '@/widgets/catalog-preloader'
import { DealsFilters } from '@/widgets/deals-filters'
import { DealsGrid } from '@/widgets/deals-grid'
import { useDealsSync } from '../model/sync'
import { useVisibleDeals } from '../model/visible'

const { pending, blocking, refresh } = useDealsSync()
const visibleDeals = useVisibleDeals()

// After a deep scroll, a new category or order should start from the top of the list.
watch([catalogMode, selectedCategory, sortKey], () => {
  const grid = document.getElementById('deals')
  if (grid && grid.getBoundingClientRect().top < 0) grid.scrollIntoView({ block: 'start' })
})
</script>

<template>
  <AppHeader :inert="blocking" @refresh="refresh" />
  <main :inert="blocking" class="mx-auto w-full max-w-[1920px] px-3 pb-10 sm:px-6">
    <DealsFilters />
    <DealsGrid :items="visibleDeals" :mode="catalogMode" :pending="pending" />
  </main>
  <CatalogPreloader v-if="blocking" :mode="catalogMode" @cancel="catalogMode = 'promo'" />
</template>
