import { motion } from 'motion/react'
import { MoodArt } from './GeneratedArt'
import type { MoodId } from '../lib/types'
import { spring, STAGGER } from '../lib/motion'

type MoodChoice = { id: MoodId; label: string; blurb: string }

type ImageMoodPickerProps = {
  choices: MoodChoice[]
  value: string
  onChange: (id: string) => void
}

export function ImageMoodPicker({ choices, value, onChange }: ImageMoodPickerProps) {
  return (
    <div className="grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      {choices.map((choice, i) => {
        const selected = value === choice.id
        return (
          <motion.button
            key={choice.id}
            type="button"
            onClick={() => onChange(choice.id)}
            aria-pressed={selected}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: i * STAGGER }}
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="group overflow-hidden rounded-card text-left"
            style={{
              backgroundColor: 'var(--gf-surface)',
              boxShadow: selected ? 'var(--gf-shadow-lift)' : 'var(--gf-shadow-rest)',
            }}
          >
            <div className="relative aspect-4/3 overflow-hidden">
              <MoodArt mood={choice.id} />
              <motion.div
                className="pointer-events-none absolute inset-0 rounded-t-card"
                animate={{
                  boxShadow: selected
                    ? 'inset 0 0 0 3px var(--gf-accent)'
                    : 'inset 0 0 0 0 var(--gf-accent)',
                }}
                transition={spring}
              />
            </div>
            <div className="flex items-baseline justify-between gap-2 px-4 py-3">
              <div>
                <p
                  className="text-sm font-medium transition-colors"
                  style={{ color: selected ? 'var(--gf-accent)' : 'var(--gf-ink)' }}
                >
                  {choice.label}
                </p>
                <p className="mt-0.5 text-xs text-ink-faint">{choice.blurb}</p>
              </div>
            </div>
          </motion.button>
        )
      })}
    </div>
  )
}
