import { STORAGE_PREFIX } from '@/shared/config'
import type { Cached } from './cache'

const STORE = 'cache'

const settled = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

async function withStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  const opening = indexedDB.open(`${STORAGE_PREFIX}${STORE}`, 1)
  opening.onupgradeneeded = () => opening.result.createObjectStore(STORE)
  const db = await settled(opening)
  try {
    return await settled(run(db.transaction(STORE, mode).objectStore(STORE)))
  } finally {
    db.close()
  }
}

/** Same contract as `readCache`, for values over the localStorage quota. */
export async function readLargeCache<T>(key: string, ttlMs: number): Promise<Cached<T> | null> {
  try {
    const entry = await withStore<Cached<T> | undefined>('readonly', (store) => store.get(key))
    return entry && Date.now() - entry.ts < ttlMs ? entry : null
  } catch {
    return null
  }
}

export async function writeLargeCache<T>(key: string, value: T, ts = Date.now()) {
  try {
    await withStore('readwrite', (store) => store.put({ ts, value } satisfies Cached<T>, key))
  } catch {
    // Private mode or no space: the cache is an optimisation, the app works without it.
  }
}
