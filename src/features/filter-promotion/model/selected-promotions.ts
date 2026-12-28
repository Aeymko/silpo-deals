import { useStorage } from '@vueuse/core'
import { DEFAULT_PROMOTIONS, STORAGE_PREFIX } from '@/shared/config'

/** Promotion codes sent to the API; an empty list means every promotion. */
export const selectedPromotions = useStorage<string[]>(`${STORAGE_PREFIX}promotions`, DEFAULT_PROMOTIONS)

/**
 * Toggles `code`. Stored codes the branch no longer offers have no chip to switch off, so once
 * nothing in `offered` stays selected they are dropped too and the list means every promotion again.
 */
export function toggledPromotions(selected: readonly string[], code: string, offered: readonly string[]) {
  const next = selected.includes(code) ? selected.filter((c) => c !== code) : [...selected, code]
  return next.some((c) => offered.includes(c)) ? next : []
}

export function togglePromotion(code: string, offered: readonly string[]) {
  selectedPromotions.value = toggledPromotions(selectedPromotions.value, code, offered)
}
