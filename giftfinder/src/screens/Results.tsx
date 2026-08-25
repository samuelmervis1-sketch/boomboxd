import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ResultsGrid } from '../components/ResultsGrid'
import { GiftDetail } from '../components/GiftDetail'
import { ThemeToggle } from '../components/ThemeToggle'
import type { Gift } from '../lib/types'
import { spring, springTight } from '../lib/motion'

type ResultsProps = {
  name: string
  gifts: Gift[]
  regenerating: boolean
  error: string | null
  onRegenerate: () => void
  onStartOver: () => void
}

export function Results({
  name,
  gifts,
  regenerating,
  error,
  onRegenerate,
  onStartOver,
}: ResultsProps) {
  const [open, setOpen] = useState<Gift | null>(null)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={spring}
      className="min-h-dvh"
    >
      <header className="flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
        <span className="text-micro font-medium uppercase text-ink-faint">Gift Finder</span>
        <ThemeToggle />
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-10 sm:px-10 sm:pt-16">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className="display-type text-title text-balance text-ink"
        >
          Nine things for {name}.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring, delay: 0.06 }}
          className="mt-4 max-w-lg text-lead text-ink-soft"
        >
          Tap any one to see why it fits and where to get it.
        </motion.p>

        <div className="mt-12">
          <ResultsGrid gifts={gifts} onOpen={setOpen} />
        </div>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 rounded-2xl bg-accent-tint px-5 py-4 text-sm text-accent"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ ...spring, delay: 0.5 }}
          className="mt-14 flex flex-wrap items-center gap-4"
        >
          <motion.button
            type="button"
            onClick={onRegenerate}
            disabled={regenerating}
            whileHover={regenerating ? undefined : { scale: 1.03, y: -2 }}
            whileTap={regenerating ? undefined : { scale: 0.97 }}
            transition={springTight}
            className="inline-flex items-center gap-2.5 rounded-chip px-7 py-3.5 text-base font-medium disabled:cursor-wait"
            style={{
              backgroundColor: 'var(--gf-accent)',
              color: 'var(--gf-accent-ink)',
              boxShadow: 'var(--gf-shadow-accent)',
              opacity: regenerating ? 0.6 : 1,
            }}
          >
            <motion.span
              aria-hidden
              animate={regenerating ? { rotate: 360 } : { rotate: 0 }}
              transition={
                regenerating
                  ? { duration: 1, repeat: Infinity, ease: 'linear' }
                  : springTight
              }
              className="inline-block"
            >
              ↻
            </motion.span>
            {regenerating ? 'Thinking again…' : 'Nine more'}
          </motion.button>

          <button
            type="button"
            onClick={onStartOver}
            className="rounded-chip px-5 py-3.5 text-base text-ink-faint transition-colors hover:text-ink"
          >
            Someone else
          </button>
        </motion.div>
      </main>

      <AnimatePresence>
        {open && <GiftDetail gift={open} name={name} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </motion.div>
  )
}
