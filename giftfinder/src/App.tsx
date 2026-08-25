import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { Landing } from './screens/Landing'

type Stage = 'landing' | 'quiz'

export default function App() {
  const [stage, setStage] = useState<Stage>('landing')
  const [name, setName] = useState('')

  function start(personName: string) {
    setName(personName)
    setStage('quiz')
  }

  return (
    <AnimatePresence mode="wait">
      {stage === 'landing' ? (
        <Landing key="landing" onStart={start} />
      ) : (
        <div key="quiz" className="grid min-h-dvh place-items-center px-6">
          <p className="text-lead text-ink-soft">Quiz for {name} — next step.</p>
        </div>
      )}
    </AnimatePresence>
  )
}
