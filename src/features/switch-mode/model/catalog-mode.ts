import { useStorage } from '@vueuse/core'
import type { CatalogMode } from '@/shared/api/silpo'
import { STORAGE_PREFIX } from '@/shared/config'

export const catalogMode = useStorage<CatalogMode>(`${STORAGE_PREFIX}mode`, 'promo')
