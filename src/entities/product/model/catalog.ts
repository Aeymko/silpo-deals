import { computed, ref, shallowRef } from 'vue'
import type { ProductsQuery } from '@/shared/api/silpo'
import { readCache, writeCache } from '@/shared/lib/cache'
import { readLargeCache, writeLargeCache } from '@/shared/lib/large-cache'
import { fetchAllProducts } from '../api/fetch-products'
import { type Deal, type Product, toDeal } from '../lib/deal'

const CACHE_KEY = 'catalog'
const TTL_MS = 30 * 60 * 1000
/** Results kept in memory, so switching between the modes is instant. */
const MEMORY_LIMIT = 2

interface CatalogCache {
  query: string
  items: Product[]
}

interface Snapshot {
  ts: number
  deals: Deal[]
}

export const deals = shallowRef<Deal[]>([])
/** The query `deals` belongs to. */
export const loadedQuery = shallowRef<ProductsQuery | null>(null)
export const loadedAt = ref<number | null>(null)
/** Download progress 0…1, or `null` when idle. */
export const progress = ref<number | null>(null)
/** Products in the current download, or `null` until the API tells. */
export const downloadTotal = ref<number | null>(null)
export const loadError = ref<string | null>(null)
export const loading = computed(() => progress.value !== null)

const memory = new Map<string, Snapshot>()
let controller: AbortController | null = null

function apply(query: ProductsQuery, key: string, snapshot: Snapshot) {
  memory.delete(key)
  memory.set(key, snapshot)
  for (const oldest of memory.keys()) {
    if (memory.size <= MEMORY_LIMIT) break
    memory.delete(oldest)
  }
  deals.value = snapshot.deals
  loadedQuery.value = query
  loadedAt.value = snapshot.ts
}

function readMemory(key: string): Snapshot | null {
  const recent = memory.get(key)
  return recent && Date.now() - recent.ts < TTL_MS ? recent : null
}

/** The whole assortment is over the localStorage quota, so it lives in IndexedDB. */
async function readStored(mode: ProductsQuery['mode'], key: string): Promise<Snapshot | null> {
  const stored =
    mode === 'promo'
      ? readCache<CatalogCache>(CACHE_KEY, TTL_MS)
      : await readLargeCache<CatalogCache>(CACHE_KEY, TTL_MS)
  return stored?.value.query === key ? { ts: stored.ts, deals: stored.value.items.map(toDeal) } : null
}

export async function loadCatalog(query: ProductsQuery, { force = false } = {}) {
  controller?.abort()
  const ctrl = new AbortController()
  controller = ctrl
  progress.value = null
  downloadTotal.value = null
  loadError.value = null
  const key = JSON.stringify(query)

  const cached = force ? null : (readMemory(key) ?? (await readStored(query.mode, key)))
  if (controller !== ctrl) return
  if (cached) {
    apply(query, key, cached)
    return
  }

  progress.value = 0
  try {
    const items = await fetchAllProducts(query, ctrl.signal, (ratio, total) => {
      if (controller !== ctrl) return
      progress.value = ratio
      downloadTotal.value = total
    })
    if (controller !== ctrl) return
    const ts = Date.now()
    const entry: CatalogCache = { query: key, items }
    if (query.mode === 'promo') writeCache(CACHE_KEY, entry, ts)
    else writeLargeCache(CACHE_KEY, entry, ts)
    apply(query, key, { ts, deals: items.map(toDeal) })
  } catch (error) {
    if (controller !== ctrl) return
    ctrl.abort()
    loadError.value = error instanceof Error ? error.message : String(error)
  } finally {
    if (controller === ctrl) progress.value = null
  }
}
