import type { VercelRequest, VercelResponse } from '@vercel/node'

/**
 * Per-IP fixed-window limiter, ported from trackd/api/_rateLimit.js. Both
 * endpoints here are unauthenticated and one of them spends money on every
 * call, so a script hammering /api/generate-gifts could run up a real bill.
 *
 * State is in-memory on the serverless instance: it resets on cold start and
 * isn't shared across concurrent instances, so this caps one abusive client
 * hitting one warm instance, not a distributed attacker. That's the same
 * trade-off trackd accepted — a real fix needs an external store.
 */

type Bucket = { windowStart: number; count: number }

const buckets = new Map<string, Bucket>()
const WINDOW_MS = 60_000
const SWEEP_THRESHOLD = 5000

function clientIp(req: VercelRequest): string {
  const fwd = req.headers['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.length > 0) return fwd.split(',')[0].trim()
  if (Array.isArray(fwd) && fwd.length > 0) return fwd[0].split(',')[0].trim()
  return req.socket?.remoteAddress ?? 'unknown'
}

function sweep(now: number, windowMs: number) {
  for (const [ip, bucket] of buckets) {
    if (now - bucket.windowStart >= windowMs) buckets.delete(ip)
  }
}

/**
 * Returns true to let the caller proceed, or writes a 429 (with Retry-After)
 * and returns false.
 */
export function rateLimit(
  req: VercelRequest,
  res: VercelResponse,
  { limit, windowMs = WINDOW_MS }: { limit: number; windowMs?: number },
): boolean {
  const ip = clientIp(req)
  const now = Date.now()

  if (buckets.size > SWEEP_THRESHOLD) sweep(now, windowMs)

  const bucket = buckets.get(ip)
  if (!bucket || now - bucket.windowStart >= windowMs) {
    buckets.set(ip, { windowStart: now, count: 1 })
    return true
  }

  bucket.count += 1
  if (bucket.count > limit) {
    const retryAfter = Math.ceil((bucket.windowStart + windowMs - now) / 1000)
    res.setHeader('Retry-After', String(retryAfter))
    res.status(429).json({ error: 'Too many requests. Give it a minute.' })
    return false
  }
  return true
}
