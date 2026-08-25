import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Landing } from './screens/Landing'
import { Quiz } from './screens/Quiz'
import { Results } from './screens/Results'
import { LoadingReveal } from './components/LoadingReveal'
import { generateGifts } from './lib/claudeClient'
import { clearSession, loadSession, saveSession } from './lib/storage'
import type { Answers, Gift } from './lib/types'
import { spring } from './lib/motion'

type Stage = 'landing' | 'quiz' | 'loading' | 'results'

/**
 * The reveal is worth more than the two seconds it costs. A result that snaps
 * in feels cheap; one that resolves out of a deliberate pause feels considered.
 */
const MIN_REVEAL_MS = 2200

export default function App() {
  // Read once, during the first render, so a refresh restores straight into
  // the right screen instead of flashing the landing page first.
  const [restored] = useState(loadSession)
  const [stage, setStage] = useState<Stage>(() =>
    !restored ? 'landing' : restored.gifts && restored.gifts.length > 0 ? 'results' : 'quiz',
  )
  const [name, setName] = useState(restored?.name ?? '')
  const [answers, setAnswers] = useState<Answers>(restored?.answers ?? {})
  const [gifts, setGifts] = useState<Gift[]>(restored?.gifts ?? [])
  const [error, setError] = useState<string | null>(null)
  const [regenerating, setRegenerating] = useState(false)
  const seen = useRef<string[]>(restored?.gifts?.map((g) => g.name) ?? [])

  useEffect(() => {
    if (stage === 'landing') return
    saveSession({ name, answers, gifts: gifts.length > 0 ? gifts : null })
  }, [stage, name, answers, gifts])

  const run = useCallback(
    async (exclude: string[]) => {
      const started = Date.now()
      setError(null)
      try {
        const next = await generateGifts(name, answers, exclude)
        // Hold the reveal open for its full beat even on a fast response.
        const remaining = MIN_REVEAL_MS - (Date.now() - started)
        if (remaining > 0) await new Promise((r) => setTimeout(r, remaining))
        setGifts(next)
        seen.current = [...seen.current, ...next.map((g) => g.name)].slice(-60)
        setStage('results')
      } catch (err) {
        const remaining = MIN_REVEAL_MS - (Date.now() - started)
        if (remaining > 0) await new Promise((r) => setTimeout(r, remaining))
        setError(err instanceof Error ? err.message : 'Something went wrong.')
        // Fall back to results if we have an earlier batch to show; otherwise
        // return to the last question so the answers aren't stranded.
        setStage(gifts.length > 0 ? 'results' : 'quiz')
      }
    },
    [name, answers, gifts.length],
  )

  function finishQuiz() {
    setStage('loading')
    void run([])
  }

  async function regenerate() {
    setRegenerating(true)
    await run(seen.current)
    setRegenerating(false)
  }

  function startOver() {
    clearSession()
    seen.current = []
    setGifts([])
    setAnswers({})
    setName('')
    setError(null)
    setStage('landing')
  }

  return (
    <AnimatePresence mode="wait">
      {stage === 'landing' && (
        <Landing
          key="landing"
          onStart={(person) => {
            setName(person)
            setStage('quiz')
          }}
        />
      )}

      {stage === 'quiz' && (
        <div key="quiz">
          <Quiz
            name={name}
            answers={answers}
            onAnswersChange={setAnswers}
            onComplete={finishQuiz}
            onBackToStart={() => setStage('landing')}
          />
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={spring}
                className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md rounded-2xl px-5 py-4 text-sm"
                style={{ backgroundColor: 'var(--gf-surface)', boxShadow: 'var(--gf-shadow-lift)' }}
              >
                <p className="text-ink">{error}</p>
                <button
                  type="button"
                  onClick={finishQuiz}
                  className="mt-2 text-accent underline underline-offset-4"
                >
                  Try again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {stage === 'loading' && <LoadingReveal key="loading" name={name} answers={answers} />}

      {stage === 'results' && (
        <Results
          key="results"
          name={name}
          gifts={gifts}
          regenerating={regenerating}
          error={error}
          onRegenerate={() => void regenerate()}
          onStartOver={startOver}
        />
      )}
    </AnimatePresence>
  )
}
