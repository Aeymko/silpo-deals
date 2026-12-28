import { getProductsPage, PAGE_SIZE, type ProductDto, type ProductsQuery, runPool } from '@/shared/api/silpo'
import { type Product, toProduct } from '../lib/deal'

const CONCURRENCY = 6

/** Downloads every page of the query in parallel; `onProgress` receives 0…1 and the product count. */
export async function fetchAllProducts(
  query: ProductsQuery,
  signal: AbortSignal,
  onProgress: (ratio: number, total: number) => void,
): Promise<Product[]> {
  const first = await getProductsPage(query, 0, signal)
  const pages: ProductDto[][] = [first.items]
  const totalPages = Math.max(1, Math.ceil(first.total / PAGE_SIZE))
  const rest = Array.from({ length: totalPages - 1 }, (_, i) => i + 1)
  let done = 1
  onProgress(done / totalPages, first.total)

  // Stored by index, not arrival, so equal products keep the popularity order.
  await runPool(rest, CONCURRENCY, async (index) => {
    const page = await getProductsPage(query, index * PAGE_SIZE, signal)
    pages[index] = page.items
    onProgress(++done / totalPages, first.total)
  })

  // Popularity order shifts while paging, so the same product can arrive twice.
  const byId = new Map<string, Product>()
  for (const page of pages) {
    for (const dto of page) if (!dto.isTobacco && !byId.has(dto.id)) byId.set(dto.id, toProduct(dto))
  }
  return [...byId.values()]
}
