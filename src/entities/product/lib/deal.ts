import type { ProductDto } from '@/shared/api/silpo'

export interface Product {
  id: string
  title: string
  brand: string
  icon: string
  slug: string
  section: string
  price: number
  oldPrice: number
  unit: string
  promotions: string[]
  rating: number | null
  ratingCount: number
}

export interface Deal extends Product {
  /** Hryvnias saved against the regular price. */
  saving: number
  /** Percentage off the regular price, unrounded so sorting stays exact. */
  discount: number
  /** Price per 100 g, litre or piece, precomputed because sorting reads it many times. */
  unitPrice: UnitPrice | null
}

export interface UnitPrice {
  value: number
  unit: '100 г' | '1 л' | 'шт'
}

export function unitPriceFor(price: number, ratio: string): UnitPrice | null {
  const normalized = ratio.toLowerCase().replace(/\s/g, '').replace(',', '.').replace(/[x×х]/g, '*')
  if (normalized === 'шт') return { value: price, unit: 'шт' }

  const match = /^(?:(\d+(?:\.\d+)?)\*)?(\d+(?:\.\d+)?)(г|кг|мл|л|шт)$/.exec(normalized)
  if (!match) return null

  const multiplier = Number(match[1] ?? 1)
  const amount = Number(match[2]) * multiplier
  const sourceUnit = match[3]
  if (!Number.isFinite(amount) || amount <= 0) return null

  if (sourceUnit === 'г' || sourceUnit === 'кг') {
    const grams = sourceUnit === 'кг' ? amount * 1000 : amount
    return { value: (price / grams) * 100, unit: '100 г' }
  }
  if (sourceUnit === 'мл' || sourceUnit === 'л') {
    const milliliters = sourceUnit === 'л' ? amount * 1000 : amount
    return { value: (price / milliliters) * 1000, unit: '1 л' }
  }
  return { value: price / amount, unit: 'шт' }
}

export const toProduct = (dto: ProductDto): Product => ({
  id: dto.id,
  title: dto.title,
  brand: dto.brandTitle ?? '',
  icon: dto.icon ?? '',
  slug: dto.slug,
  section: dto.sectionSlug,
  price: Number(dto.displayPrice ?? dto.price) || 0,
  oldPrice: Number(dto.displayOldPrice ?? dto.oldPrice) || 0,
  unit: dto.displayRatio || dto.ratio || '',
  promotions: (dto.promotions ?? []).map((p) => p.id),
  rating: dto.guestProductRating ?? null,
  ratingCount: dto.guestProductRatingCount ?? 0,
})

export function toDeal(product: Product): Deal {
  const saving =
    product.oldPrice > product.price ? Math.round((product.oldPrice - product.price) * 100) / 100 : 0
  return {
    ...product,
    saving,
    discount: saving ? (saving / product.oldPrice) * 100 : 0,
    unitPrice: unitPriceFor(product.price, product.unit),
  }
}

/** Tailwind background for the discount badge: the deeper the cut, the hotter the colour. */
export function discountTone(discount: number) {
  if (discount >= 45) return 'bg-discount-hot'
  if (discount >= 25) return 'bg-discount-warm'
  return 'bg-discount-mild'
}
