import { motion } from 'motion/react'
import { spring } from '../lib/motion'

type ProgressIndicatorProps = {
  total: number
  current: number
  onJump: (index: number) => void
}

/**
 * A row of dots that fill as you go. The current one stretches into a pill, so
 * position is readable at a glance without a percentage.
 */
export function ProgressIndicator({ total, current, onJump }: ProgressIndicatorProps) {
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label={`Question ${current + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => {
        const done = i < current
        const active = i === current
        return (
          <motion.button
            key={i}
            type="button"
            // Going back is allowed; skipping ahead to an unanswered question
            // is not.
            disabled={i > current}
            onClick={() => onJump(i)}
            aria-label={`Question ${i + 1}`}
            aria-current={active ? 'step' : undefined}
            whileHover={i <= current ? { scale: 1.3 } : undefined}
            className="h-2 rounded-full disabled:cursor-default"
            animate={{
              width: active ? 26 : 8,
              backgroundColor: done || active ? 'var(--gf-accent)' : 'var(--gf-line)',
              opacity: done ? 0.55 : 1,
            }}
            transition={spring}
          />
        )
      })}
    </div>
  )
}
