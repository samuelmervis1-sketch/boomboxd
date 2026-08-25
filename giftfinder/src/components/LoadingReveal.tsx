import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { spring, springSoft } from '../lib/motion'
import { asArray, type Answers } from '../lib/types'

type LoadingRevealProps = {
  name: string
  answers: Answers
}

/**
 * Status lines drawn from their actual answers, so the wait reads as the app
 * thinking about this person rather than a spinner with jokes attached.
 */
function statusLines(name: string, answers: Answers): string[] {
  const interests = asArray(answers['interests'])
  const vibe = asArray(answers['vibe'])
  const lines = [
    `Reading everything you said about ${name}`,
    'Throwing out the obvious answers',
  ]
  if (interests.length > 0) lines.push(`Following the ${interests[0].toLowerCase()} thread`)
  if (vibe.length > 0) lines.push(`Weighing "${vibe[0].toLowerCase()}" against your budget`)
  if (answers['wants']) lines.push('Taking that hint seriously')
  lines.push('Ruling out another scented candle', `Checking these actually sound like ${name}`)
  return lines
}

export function LoadingReveal({ name, answers }: LoadingRevealProps) {
  const lines = statusLines(name, answers)
  const [index, setIndex] = useState(0)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % lines.length), 1500)
    return () => clearInterval(id)
  }, [lines.length])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={springSoft}
      className="grid min-h-dvh place-items-center px-6"
    >
      <div className="flex w-full max-w-lg flex-col items-center text-center">
        <Orbit reduceMotion={Boolean(reduceMotion)} />

        <div className="mt-14 h-16 w-full">
          <AnimatePresence mode="wait">
            <motion.p
              key={index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={spring}
              className="text-lead text-ink-soft"
            >
              {lines[index]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}

/** Three rings at different speeds — a shape filling, not a progress bar. */
function Orbit({ reduceMotion }: { reduceMotion: boolean }) {
  const rings = [
    { size: 132, duration: 7, dash: '3 10' },
    { size: 96, duration: 5, dash: '2 8' },
    { size: 60, duration: 3.4, dash: '1 6' },
  ]

  return (
    <div className="relative grid size-[132px] place-items-center">
      {rings.map((ring, i) => (
        <motion.svg
          key={ring.size}
          width={ring.size}
          height={ring.size}
          viewBox="0 0 100 100"
          className="absolute"
          animate={reduceMotion ? undefined : { rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: ring.duration, repeat: Infinity, ease: 'linear' }}
        >
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="var(--gf-accent)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={ring.dash}
            opacity={0.35 + i * 0.25}
          />
        </motion.svg>
      ))}
      <motion.span
        className="size-3 rounded-full bg-accent"
        animate={reduceMotion ? undefined : { scale: [1, 1.5, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}
