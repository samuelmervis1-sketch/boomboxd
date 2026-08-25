import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Choice } from '../lib/types'
import { spring, springTight } from '../lib/motion'

type ChipSelectProps = {
  choices: Choice[]
  value: string[]
  multi: boolean
  /** Selecting past this drops the oldest pick rather than blocking the tap. */
  max?: number
  allowOther?: boolean
  onChange: (value: string[]) => void
}

export function ChipSelect({ choices, value, multi, max, allowOther, onChange }: ChipSelectProps) {
  const [otherText, setOtherText] = useState('')
  const known = new Set(choices.map((c) => c.id))
  const customs = value.filter((v) => !known.has(v))

  function toggle(id: string) {
    if (!multi) {
      onChange([id])
      return
    }
    if (value.includes(id)) {
      onChange(value.filter((v) => v !== id))
      return
    }
    const next = [...value, id]
    // Rolling window: tapping a third option replaces the first, which beats a
    // dead tap with no explanation.
    onChange(max ? next.slice(-max) : next)
  }

  function addOther() {
    const text = otherText.trim()
    if (!text || value.includes(text)) {
      setOtherText('')
      return
    }
    onChange(max ? [...value, text].slice(-max) : [...value, text])
    setOtherText('')
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2.5">
        {choices.map((choice, i) => (
          <Chip
            key={choice.id}
            label={choice.label}
            selected={value.includes(choice.id)}
            index={i}
            onClick={() => toggle(choice.id)}
          />
        ))}
        <AnimatePresence>
          {customs.map((custom) => (
            <Chip
              key={custom}
              label={custom}
              selected
              index={0}
              removable
              onClick={() => onChange(value.filter((v) => v !== custom))}
            />
          ))}
        </AnimatePresence>
      </div>

      {allowOther && (
        <div className="flex items-center gap-2">
          <input
            value={otherText}
            onChange={(e) => setOtherText(e.target.value.slice(0, 40))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                e.stopPropagation()
                addOther()
              }
            }}
            placeholder="Something else…"
            aria-label="Add your own"
            className="w-48 rounded-chip border border-line bg-transparent px-4 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
          />
          <AnimatePresence>
            {otherText.trim().length > 0 && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={springTight}
                onClick={addOther}
                className="rounded-chip bg-accent-tint px-4 py-2 text-sm font-medium text-accent"
              >
                Add
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

type ChipProps = {
  label: string
  selected: boolean
  index: number
  removable?: boolean
  onClick: () => void
}

function Chip({ label, selected, index, removable, onClick }: ChipProps) {
  return (
    <motion.button
      type="button"
      layout
      onClick={onClick}
      aria-pressed={selected}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ ...spring, opacity: { duration: 0.14 }, delay: Math.min(index, 8) * 0.018 }}
      whileHover={{ scale: 1.04, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className="rounded-chip px-5 py-3 text-base transition-colors duration-200"
      style={{
        backgroundColor: selected ? 'var(--gf-accent)' : 'var(--gf-surface)',
        color: selected ? 'var(--gf-accent-ink)' : 'var(--gf-ink-soft)',
        boxShadow: selected ? 'var(--gf-shadow-accent)' : 'var(--gf-shadow-rest)',
      }}
    >
      {label}
      {removable && <span className="ml-2 opacity-70">×</span>}
    </motion.button>
  )
}
