/**
 * Deterministic card art for gifts with no usable photo. Everything is derived
 * from the gift's own name, so the same gift always looks the same, and every
 * hue is blended toward the surface token — which means the art re-tints itself
 * in dark mode instead of glowing.
 */

function hash(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

/**
 * Hues stay inside one warm family so the grid never turns into confetti.
 * The modulo matters: without it the band runs past 360 into yellow-green.
 */
function hueFor(n: number): number {
  return (352 + (n % 56)) % 360 // 352deg .. 48deg — rose through ember to amber
}

/**
 * Blends a hue toward the current surface colour. `weight` is how much of the
 * hue survives — low numbers are barely-there tints.
 */
export function tint(hue: number, weight: number, saturation = 56): string {
  return `color-mix(in oklab, hsl(${hue} ${saturation}% 55%) ${weight}%, var(--gf-surface))`
}

export type ArtSpec = {
  background: string
  blobs: { cx: number; cy: number; r: number; fill: string }[]
  ring: { cx: number; cy: number; r: number; stroke: string }
}

export function artFor(seed: string): ArtSpec {
  const n = hash(seed)
  const hue = hueFor(n)
  const partner = hueFor(n + 137)

  const rand = (index: number, min: number, max: number) => {
    const v = (Math.floor(n / 7 ** index) % 1000) / 1000
    return min + v * (max - min)
  }

  return {
    background: `linear-gradient(${140 + (n % 80)}deg, ${tint(hue, 24)} 0%, ${tint(partner, 11)} 100%)`,
    blobs: [
      { cx: rand(1, 18, 52), cy: rand(2, 22, 58), r: rand(3, 22, 34), fill: tint(hue, 40) },
      { cx: rand(4, 52, 88), cy: rand(5, 48, 82), r: rand(6, 16, 28), fill: tint(partner, 32) },
      { cx: rand(7, 32, 78), cy: rand(8, 14, 44), r: rand(9, 9, 18), fill: tint(hue, 52) },
    ],
    // Always drawn: one crisp element stops the card reading as a loading
    // skeleton, which is what pure blur alone looks like.
    ring: { cx: rand(2, 28, 72), cy: rand(4, 28, 72), r: rand(6, 26, 40), stroke: tint(hue, 46) },
  }
}
