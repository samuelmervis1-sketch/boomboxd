import type { Transition, Variants } from 'motion/react'

/**
 * One spring drives the whole app. Reusing a single physics profile is what
 * makes screen changes, chip taps and card reveals feel like the same object
 * moving rather than a pile of separate animations.
 */
export const spring: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 32,
  mass: 0.9,
}

/** Softer and slower — for large surfaces where the default reads as snappy. */
export const springSoft: Transition = {
  type: 'spring',
  stiffness: 180,
  damping: 26,
  mass: 1,
}

/** Tight and quick — for press feedback that must not lag the finger. */
export const springTight: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 30,
  mass: 0.6,
}

/** Seconds between siblings in a staggered reveal. */
export const STAGGER = 0.055

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: spring },
}

/**
 * Children rise in sequence. `delayChildren` buys a beat before the first one
 * so the container's own entrance is legible first.
 */
export function stagger(delayChildren = 0.08): Variants {
  return {
    hidden: {},
    show: {
      transition: { staggerChildren: STAGGER, delayChildren },
    },
  }
}

/** Press feedback for anything tappable. */
export const pressable = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.97 },
  transition: springTight,
} as const

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
