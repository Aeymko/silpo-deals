export { type Deal, discountTone, type Product, toDeal, toProduct, unitPriceFor } from './lib/deal'
export {
  deals,
  downloadTotal,
  loadCatalog,
  loadError,
  loadedAt,
  loadedQuery,
  loading,
  progress,
} from './model/catalog'
export { default as ProductCard } from './ui/ProductCard.vue'
export { default as ProductCardSkeleton } from './ui/ProductCardSkeleton.vue'
