import { artFor, tint } from '../lib/placeholderArt'
import type { MoodId } from '../lib/types'

/** Fallback artwork for a gift with no usable photograph. */
export function GiftArt({ seed }: { seed: string }) {
  const art = artFor(seed)
  return (
    <div className="absolute inset-0" style={{ background: art.background }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="size-full">
        <g filter="url(#soften)">
          {art.blobs.map((blob, i) => (
            <circle key={i} cx={blob.cx} cy={blob.cy} r={blob.r} fill={blob.fill} />
          ))}
        </g>
        <circle
          cx={art.ring.cx}
          cy={art.ring.cy}
          r={art.ring.r}
          fill="none"
          stroke={art.ring.stroke}
          strokeWidth="0.7"
        />
        <defs>
          <filter id="soften">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
        </defs>
      </svg>
    </div>
  )
}

/**
 * One hand-drawn motif per aesthetic. These carry real meaning — the shapes are
 * how you tell minimalist from maximalist at a glance — so they're authored
 * rather than generated.
 */
export function MoodArt({ mood }: { mood: MoodId }) {
  const common = 'size-full'
  switch (mood) {
    case 'minimalist':
      return (
        <svg viewBox="0 0 100 100" className={common} style={{ background: tint(30, 6) }}>
          <circle cx="50" cy="44" r="17" fill="none" stroke={tint(20, 70)} strokeWidth="1.1" />
          <line x1="26" y1="74" x2="74" y2="74" stroke={tint(20, 40)} strokeWidth="1.1" />
        </svg>
      )
    case 'maximalist':
      return (
        <svg viewBox="0 0 100 100" className={common} style={{ background: tint(340, 14) }}>
          <circle cx="36" cy="40" r="24" fill={tint(12, 62)} />
          <rect x="44" y="30" width="34" height="34" rx="4" fill={tint(46, 66)} opacity="0.85" />
          <path d="M20 78 L44 46 L68 78 Z" fill={tint(320, 52)} opacity="0.8" />
          <circle cx="72" cy="72" r="13" fill={tint(28, 74)} opacity="0.9" />
          <path d="M10 22 q14 -12 28 0 t28 0" fill="none" stroke={tint(0, 60)} strokeWidth="2" />
        </svg>
      )
    case 'vintage':
      return (
        <svg viewBox="0 0 100 100" className={common} style={{ background: tint(36, 16, 45) }}>
          <path d="M30 82 V46 a20 20 0 0 1 40 0 V82 Z" fill={tint(28, 44, 48)} />
          <g fill={tint(20, 62, 40)}>
            {Array.from({ length: 5 }, (_, r) =>
              Array.from({ length: 7 }, (_, c) => (
                <circle key={`${r}-${c}`} cx={20 + c * 10} cy={16 + r * 5} r={1.6 - r * 0.2} />
              )),
            )}
          </g>
        </svg>
      )
    case 'outdoorsy':
      return (
        <svg viewBox="0 0 100 100" className={common} style={{ background: tint(24, 9) }}>
          <circle cx="70" cy="28" r="11" fill={tint(32, 62)} />
          <path d="M0 86 L30 40 L52 86 Z" fill={tint(14, 56)} />
          <path d="M38 86 L66 46 L96 86 Z" fill={tint(20, 40)} />
          <path d="M60 60 L66 46 L72 60 Z" fill={tint(30, 14)} />
        </svg>
      )
    case 'tech':
      return (
        <svg viewBox="0 0 100 100" className={common} style={{ background: tint(20, 8) }}>
          <g stroke={tint(18, 26)} strokeWidth="0.6">
            {Array.from({ length: 6 }, (_, i) => (
              <line key={`v${i}`} x1={16 + i * 14} y1="10" x2={16 + i * 14} y2="90" />
            ))}
            {Array.from({ length: 6 }, (_, i) => (
              <line key={`h${i}`} x1="10" y1={16 + i * 14} x2="90" y2={16 + i * 14} />
            ))}
          </g>
          <circle cx="58" cy="44" r="12" fill={tint(14, 66)} />
          <circle cx="58" cy="44" r="20" fill="none" stroke={tint(14, 34)} strokeWidth="0.9" />
        </svg>
      )
    case 'cozy':
      return (
        <svg viewBox="0 0 100 100" className={common} style={{ background: tint(30, 12) }}>
          <rect x="30" y="52" width="40" height="30" rx="6" fill={tint(22, 52)} />
          <rect x="24" y="46" width="52" height="8" rx="4" fill={tint(26, 66)} />
          <g fill="none" stroke={tint(18, 40)} strokeWidth="2" strokeLinecap="round">
            <path d="M42 36 q6 -7 0 -14" />
            <path d="M52 34 q6 -8 0 -16" />
            <path d="M62 36 q6 -7 0 -14" />
          </g>
        </svg>
      )
  }
}
