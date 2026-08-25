import type { GiftImage } from './types'

const cache = new Map<string, GiftImage | null>()

/**
 * Looks up a photo for a gift. Resolves to null — never throws — when there's
 * no key, no match, or the network is having a bad day; the caller draws its
 * own art in that case.
 */
export async function findImage(query: string): Promise<GiftImage | null> {
  if (cache.has(query)) return cache.get(query) ?? null

  try {
    const response = await fetch(`/api/image-search?q=${encodeURIComponent(query)}`)
    if (!response.ok) {
      cache.set(query, null)
      return null
    }
    const data = (await response.json()) as { image: GiftImage | null }
    cache.set(query, data.image)
    return data.image
  } catch {
    cache.set(query, null)
    return null
  }
}
