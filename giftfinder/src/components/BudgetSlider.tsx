import { motion } from 'motion/react'
import type { Choice } from '../lib/types'
import { spring, springTight } from '../lib/motion'

type BudgetSliderProps = {
  choices: Choice[]
  value: string
  onChange: (id: string) => void
}

/**
 * Four stops rather than a continuous range — the answer feeding the prompt is
 * a bracket, so pretending to have dollar precision would be a lie. The track
 * fills to the active stop with the shared spring.
 */
export function BudgetSlider({ choices, value, onChange }: BudgetSliderProps) {
  const index = Math.max(0, choices.findIndex((c) => c.id === value))
  const selected = choices.some((c) => c.id === value)
  const fraction = choices.length > 1 ? index / (choices.length - 1) : 0

  return (
    <div className="w-full max-w-xl">
      <motion.p
        key={value || 'none'}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
        className="display-type mb-10 text-title text-ink"
      >
        {selected ? choices[index].label : 'Pick a range'}
      </motion.p>

      <div className="relative">
        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-line" />
        <motion.div
          className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-accent"
          animate={{ width: selected ? `${fraction * 100}%` : '0%' }}
          transition={spring}
        />

        <div className="relative flex items-center justify-between">
          {choices.map((choice, i) => {
            const active = selected && i <= index
            const isCurrent = selected && i === index
            return (
              <motion.button
                key={choice.id}
                type="button"
                onClick={() => onChange(choice.id)}
                aria-label={choice.label}
                aria-pressed={isCurrent}
                whileHover={{ scale: 1.25 }}
                whileTap={{ scale: 0.9 }}
                transition={springTight}
                className="relative grid size-9 place-items-center"
              >
                <motion.span
                  className="block rounded-full"
                  animate={{
                    width: isCurrent ? 22 : 12,
                    height: isCurrent ? 22 : 12,
                    backgroundColor: active ? 'var(--gf-accent)' : 'var(--gf-inset)',
                    boxShadow: isCurrent ? 'var(--gf-shadow-accent)' : 'none',
                  }}
                  transition={spring}
                />
              </motion.button>
            )
          })}
        </div>

        <div className="mt-4 flex items-start justify-between">
          {choices.map((choice, i) => (
            <button
              key={choice.id}
              type="button"
              onClick={() => onChange(choice.id)}
              className="w-9 text-center text-xs transition-colors"
              style={{
                color: selected && i === index ? 'var(--gf-accent)' : 'var(--gf-ink-faint)',
              }}
            >
              <span className="inline-block w-max -translate-x-1/2 translate-x-[18px]">
                {choice.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
