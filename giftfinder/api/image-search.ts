import type { VercelRequest, VercelResponse } from '@vercel/node'
import { rateLimit } from './_rateLimit.js'

/**
 * Proxies Unsplash so the access key never reaches the browser, and so the CDN
 * can cache the lookup. Returns `{ image: null }` rather than an error when
 * there is no key or no good match — the client draws its own card art in that
 * case, and a missing photo is not a failure worth surfacing.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  if (!rateLimit(req, res, { limit: 120 })) return

  const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : ''
  if (!query) return res.status(400).json({ error: 'Missing q' })

  const key = process.env.UNSPLASH_ACCESS_KEY
  if (!key) return res.status(200).json({ image: null })

  const url = new URL('https://api.unsplash.com/search/photos')
  url.searchParams.set('query', query)
  url.searchParams.set('per_page', '1')
  url.searchParams.set('orientation', 'landscape')
  url.searchParams.set('content_filter', 'high')

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Client-ID ${key}`,
        'Accept-Version': 'v1',
      },
    })

    if (!response.ok) {
      console.error('Unsplash returned', response.status)
      return res.status(200).json({ image: null })
    }

    const data = (await response.json()) as UnsplashSearch
    const photo = data.results?.[0]
    if (!photo) return res.status(200).json({ image: null })

    // Unsplash's API terms require pinging the download endpoint when a photo
    // is actually used, and crediting the photographer (the client renders it).
    if (photo.links?.download_location) {
      void fetch(photo.links.download_location, {
        headers: { Authorization: `Client-ID ${key}` },
      }).catch(() => {})
    }

    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800')
    return res.status(200).json({
      image: {
        url: photo.urls.regular,
        credit: {
          name: photo.user?.name ?? 'Unsplash',
          link: photo.user?.links?.html ?? 'https://unsplash.com',
        },
      },
    })
  } catch (error) {
    console.error('image-search failed', error)
    return res.status(200).json({ image: null })
  }
}

type UnsplashSearch = {
  results?: {
    urls: { regular: string }
    links?: { download_location?: string }
    user?: { name?: string; links?: { html?: string } }
  }[]
}
