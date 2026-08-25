import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { spring } from '../lib/motion'
import type { Question } from '../lib/types'

type QuizCardProps = {
  question: Question
  prompt: string
  /** +1 moving forward, -1 moving back — the slide reads directionally. */
  direction: number
  children: ReactNode
}

/**
 * Movement is springy, but opacity is a short tween. Letting a spring carry
 * opacity too means the next question isn't readable for the better part of a
 * second — across ten questions that's the difference between quick and slow.
 * The exit is a fast tween for the same reason: nobody needs to watch it.
 */
const enter = { ...spring, opacity: { duration: 0.16, ease: 'easeOut' as const } }
const exitTween = { duration: 0.14, ease: 'easeIn' as const }

export function QuizCard({ question, prompt, direction, children }: QuizCardProps) {
  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: direction * 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: direction * -32, transition: exitTween }}
      transition={enter}
      className="flex w-full flex-col"
    >
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={enter}
        className="display-type text-title text-balance text-ink"
      >
        {prompt}
      </motion.h2>

      {question.helper && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...enter, delay: 0.03 }}
          className="mt-4 max-w-lg text-lead text-ink-soft"
        >
          {question.helper}
        </motion.p>
      )}

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...enter, delay: 0.06 }}
        className="mt-10"
      >
        {children}
      </motion.div>
    </motion.div>
  )
}
