import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { QUESTIONS, resumeIndex } from '../lib/questions'
import { asArray, fill, type Answers, type Question } from '../lib/types'
import { QuizCard } from '../components/QuizCard'
import { ProgressIndicator } from '../components/ProgressIndicator'
import { ChipSelect } from '../components/ChipSelect'
import { BudgetSlider } from '../components/BudgetSlider'
import { TextAnswer } from '../components/TextAnswer'
import { ImageMoodPicker } from '../components/ImageMoodPicker'
import { ThemeToggle } from '../components/ThemeToggle'
import { spring, springTight } from '../lib/motion'

type QuizProps = {
  name: string
  answers: Answers
  onAnswersChange: (answers: Answers) => void
  onComplete: () => void
  onBackToStart: () => void
}

export function Quiz({ name, answers, onAnswersChange, onComplete, onBackToStart }: QuizProps) {
  const [index, setIndex] = useState(() => resumeIndex(answers))
  const [direction, setDirection] = useState(1)

  const question = QUESTIONS[index]
  const value = answers[question.id]
  const answered = Array.isArray(value) ? value.length > 0 : Boolean(value)
  const canAdvance = answered || Boolean(question.optional)

  const goNext = useCallback(() => {
    if (!canAdvance) return
    setDirection(1)
    if (index === QUESTIONS.length - 1) {
      onComplete()
      return
    }
    setIndex((i) => i + 1)
  }, [canAdvance, index, onComplete])

  const goBack = useCallback(() => {
    setDirection(-1)
    if (index === 0) {
      onBackToStart()
      return
    }
    setIndex((i) => i - 1)
  }, [index, onBackToStart])

  function setAnswer(id: string, next: string | string[]) {
    onAnswersChange({ ...answers, [id]: next })
  }

  /**
   * Single-choice questions advance on tap — waiting for a second tap on
   * "Next" is the thing that makes a quiz feel like a form.
   */
  function pickAndAdvance(id: string, next: string) {
    onAnswersChange({ ...answers, [id]: next })
    setDirection(1)
    if (index === QUESTIONS.length - 1) {
      window.setTimeout(onComplete, 140)
      return
    }
    window.setTimeout(() => setIndex((i) => i + 1), 140)
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const typing =
        event.target instanceof HTMLElement &&
        (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')

      if (event.key === 'Enter' && !typing) {
        event.preventDefault()
        goNext()
      }
      if (event.key === 'ArrowLeft' && !typing) goBack()
      if (event.key === 'ArrowRight' && !typing) goNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goNext, goBack])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={spring}
      className="flex min-h-dvh flex-col"
    >
      <header className="flex items-center justify-between gap-4 px-6 pt-6 sm:px-10 sm:pt-8">
        <button
          type="button"
          onClick={goBack}
          className="group flex items-center gap-2 text-sm text-ink-faint transition-colors hover:text-ink"
        >
          <motion.span whileHover={{ x: -3 }} transition={springTight} className="inline-block">
            ←
          </motion.span>
          Back
        </button>

        <ProgressIndicator
          total={QUESTIONS.length}
          current={index}
          onJump={(i) => {
            setDirection(i < index ? -1 : 1)
            setIndex(i)
          }}
        />

        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-12 sm:px-10">
        <p className="mb-6 text-micro font-medium uppercase text-ink-faint">
          {String(index + 1).padStart(2, '0')} — {name}
        </p>

        {/* popLayout, not "wait": with "wait" the incoming question can't mount
            until every child of the outgoing one finishes its spring, which put
            three quarters of a second between a tap and a readable question.
            Popping the old card out of flow lets them overlap. */}
        <AnimatePresence mode="popLayout" custom={direction}>
          <QuizCard key={question.id} question={question} prompt={fill(question.prompt, name)} direction={direction}>
            <QuestionInput
              question={question}
              value={value}
              onSet={setAnswer}
              onPick={pickAndAdvance}
              onSubmit={goNext}
            />
          </QuizCard>
        </AnimatePresence>
      </main>

      <footer className="sticky bottom-0 px-6 pb-8 sm:px-10">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-4">
          <NextButton
            enabled={canAdvance}
            last={index === QUESTIONS.length - 1}
            skip={!answered && Boolean(question.optional)}
            onClick={goNext}
          />
        </div>
      </footer>
    </motion.div>
  )
}

type QuestionInputProps = {
  question: Question
  value: string | string[] | undefined
  onSet: (id: string, next: string | string[]) => void
  onPick: (id: string, next: string) => void
  onSubmit: () => void
}

/** The one place question `type` maps to a component. */
function QuestionInput({ question, value, onSet, onPick, onSubmit }: QuestionInputProps) {
  switch (question.type) {
    case 'chips':
      return (
        <ChipSelect
          choices={question.choices}
          value={asArray(value)}
          multi={false}
          onChange={(next) => onPick(question.id, next[0])}
        />
      )
    case 'chips-multi':
      return (
        <ChipSelect
          choices={question.choices}
          value={asArray(value)}
          multi
          max={question.max}
          allowOther={question.allowOther}
          onChange={(next) => onSet(question.id, next)}
        />
      )
    case 'budget':
      return (
        <BudgetSlider
          choices={question.choices}
          value={typeof value === 'string' ? value : ''}
          onChange={(next) => onPick(question.id, next)}
        />
      )
    case 'text':
      return (
        <TextAnswer
          value={typeof value === 'string' ? value : ''}
          placeholder={question.placeholder}
          multiline={question.multiline}
          onChange={(next) => onSet(question.id, next)}
          onSubmit={onSubmit}
        />
      )
    case 'mood':
      return (
        <ImageMoodPicker
          choices={question.choices}
          value={typeof value === 'string' ? value : ''}
          onChange={(next) => onPick(question.id, next)}
        />
      )
  }
}

type NextButtonProps = {
  enabled: boolean
  last: boolean
  skip: boolean
  onClick: () => void
}

function NextButton({ enabled, last, skip, onClick }: NextButtonProps) {
  const label = last ? 'Find the gift' : skip ? 'Skip' : 'Next'
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={!enabled}
      whileHover={enabled ? { scale: 1.03, y: -2 } : undefined}
      whileTap={enabled ? { scale: 0.97 } : undefined}
      transition={springTight}
      animate={{
        backgroundColor: skip ? 'transparent' : enabled ? 'var(--gf-accent)' : 'var(--gf-accent-tint)',
        color: skip ? 'var(--gf-ink-faint)' : enabled ? 'var(--gf-accent-ink)' : 'var(--gf-ink-faint)',
        boxShadow: skip || !enabled ? 'none' : 'var(--gf-shadow-accent)',
      }}
      className="inline-flex items-center gap-2.5 rounded-chip px-7 py-3.5 text-base font-medium disabled:cursor-not-allowed"
    >
      {label}
      <span aria-hidden>→</span>
    </motion.button>
  )
}
