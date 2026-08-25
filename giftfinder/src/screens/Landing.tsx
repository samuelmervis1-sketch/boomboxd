import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ThemeToggle } from '../components/ThemeToggle'
import { spring, springSoft, springTight, stagger, fadeUp } from '../lib/motion'

/** Cycled through the empty input so the headline is never a dead form field. */
const PLACEHOLDER_NAMES = ['Marcus', 'Mum', 'Priya', 'my brother', 'Dan', 'Grandad']

type LandingProps = {
  onStart: (name: string) => void
}

export function Landing({ onStart }: LandingProps) {
  const [name, setName] = useState('')
  const [focused, setFocused] = useState(false)
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const reduceMotion = useReducedMotion()

  const trimmed = name.trim()
  const ready = trimmed.length > 0
  const placeholder = PLACEHOLDER_NAMES[placeholderIndex]

  // Rotate the ghost name until the user starts typing.
  useEffect(() => {
    if (name.length > 0) return
    const id = setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % PLACEHOLDER_NAMES.length)
    }, 2600)
    return () => clearInterval(id)
  }, [name])

  function submit() {
    if (!ready) return
    onStart(trimmed)
  }

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <AmbientGlow reduceMotion={Boolean(reduceMotion)} />

      <header className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ ...springSoft, delay: 0.15 }}
          className="text-micro font-medium uppercase text-ink-faint"
        >
          Gift Finder
        </motion.span>
        <ThemeToggle />
      </header>

      <motion.main
        variants={stagger(0.12)}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto flex min-h-[calc(100dvh-6rem)] w-full max-w-5xl flex-col justify-center px-6 pb-24 pt-10 sm:px-10"
      >
        <motion.h1
          variants={fadeUp}
          className="display-type text-display text-balance text-ink"
          onClick={() => inputRef.current?.focus()}
        >
          What do I get{' '}
          <NameField
            value={name}
            placeholder={placeholder}
            focused={focused}
            inputRef={inputRef}
            onChange={setName}
            onFocusChange={setFocused}
            onSubmit={submit}
          />
          ?
        </motion.h1>

        <motion.p
          variants={fadeUp}
          className="mt-8 max-w-md text-lead text-ink-soft"
        >
          Ten quick questions about them. Ninety seconds of your life. Gift ideas
          that sound like a person picked them.
        </motion.p>

        <motion.div variants={fadeUp} className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4">
          <StartButton ready={ready} onClick={submit} />
          <AnimatePresence>
            {ready && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={spring}
                className="text-sm text-ink-faint"
              >
                or press Enter
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.main>

      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ ...springSoft, delay: 0.6 }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-6 pb-8 sm:px-10"
      >
        <p className="text-sm text-ink-faint">
          No accounts. Your answers stay in this browser.
        </p>
      </motion.footer>
    </div>
  )
}

type NameFieldProps = {
  value: string
  placeholder: string
  focused: boolean
  inputRef: React.RefObject<HTMLInputElement | null>
  onChange: (value: string) => void
  onFocusChange: (focused: boolean) => void
  onSubmit: () => void
}

/**
 * The input *is* the headline. A hidden span mirrors the current text so the
 * field is exactly as wide as its content, and `layout` springs that width
 * change instead of snapping it.
 */
function NameField({
  value,
  placeholder,
  focused,
  inputRef,
  onChange,
  onFocusChange,
  onSubmit,
}: NameFieldProps) {
  const shown = value.length > 0 ? value : placeholder

  return (
    <motion.span layout transition={spring} className="relative inline-block max-w-full align-baseline">
      {/* Sizing ghost — never seen, always measured. */}
      <span aria-hidden className="invisible whitespace-pre px-[0.06em]">
        {shown}
      </span>

      {value.length === 0 && (
        <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={placeholder}
              initial={{ opacity: 0, y: '0.35em' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '-0.35em' }}
              transition={spring}
              className="absolute inset-0 whitespace-pre px-[0.06em] text-ink-faint"
            >
              {placeholder}
            </motion.span>
          </AnimatePresence>
        </span>
      )}

      <input
        ref={inputRef}
        value={value}
        onChange={(event) => onChange(event.target.value.slice(0, 32))}
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            onSubmit()
          }
        }}
        autoFocus
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        aria-label="Who is the gift for?"
        className="absolute inset-0 w-full bg-transparent px-[0.06em] text-ink caret-accent outline-none"
      />

      <motion.span
        aria-hidden
        className="absolute inset-x-0 -bottom-[0.09em] block h-[0.045em] origin-left rounded-full"
        animate={{
          backgroundColor: focused || value.length > 0 ? 'var(--gf-accent)' : 'var(--gf-ink-faint)',
          opacity: focused || value.length > 0 ? 1 : 0.45,
          scaleY: focused ? 1.35 : 1,
        }}
        transition={springTight}
      />
    </motion.span>
  )
}

function StartButton({ ready, onClick }: { ready: boolean; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={!ready}
      whileHover={ready ? { scale: 1.035, y: -2 } : undefined}
      whileTap={ready ? { scale: 0.965, y: 0 } : undefined}
      transition={springTight}
      animate={{
        backgroundColor: ready ? 'var(--gf-accent)' : 'var(--gf-accent-tint)',
        color: ready ? 'var(--gf-accent-ink)' : 'var(--gf-ink-faint)',
        boxShadow: ready ? 'var(--gf-shadow-accent)' : '0 0 0 0 rgb(0 0 0 / 0)',
      }}
      className="group inline-flex items-center gap-3 rounded-chip px-8 py-4 text-base font-medium disabled:cursor-not-allowed"
    >
      Start
      <motion.svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={{ x: ready ? 0 : -4, opacity: ready ? 1 : 0.5 }}
        transition={springTight}
      >
        <path d="M5 12h13M13 6l6 6-6 6" />
      </motion.svg>
    </motion.button>
  )
}

/* A two-stop radial gradient bands visibly at this scale; the extra stops
   give it a smooth falloff. */
const EMBER_FIELD =
  'radial-gradient(circle,' +
  ' color-mix(in srgb, var(--gf-accent) 16%, transparent) 0%,' +
  ' color-mix(in srgb, var(--gf-accent) 10%, transparent) 28%,' +
  ' color-mix(in srgb, var(--gf-accent) 5%, transparent) 48%,' +
  ' color-mix(in srgb, var(--gf-accent) 1.5%, transparent) 68%,' +
  ' transparent 84%)'

/**
 * Two very large, very soft ember fields drifting behind the type. At this
 * blur it reads as warmth in the paper rather than as a shape.
 */
function AmbientGlow({ reduceMotion }: { reduceMotion: boolean }) {
  const drift = reduceMotion
    ? undefined
    : {
        x: [0, 40, -20, 0],
        y: [0, -30, 20, 0],
        scale: [1, 1.08, 0.96, 1],
      }

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        animate={drift}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-[15%] -top-[20%] size-[55vw] min-w-[420px] rounded-full opacity-70 blur-[110px]"
        style={{ background: EMBER_FIELD }}
      />
      <motion.div
        animate={
          reduceMotion ? undefined : { x: [0, -50, 25, 0], y: [0, 25, -20, 0], scale: [1, 0.94, 1.06, 1] }
        }
        transition={{ duration: 34, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="absolute -bottom-[25%] -right-[10%] size-[50vw] min-w-[380px] rounded-full opacity-60 blur-[120px]"
        style={{ background: EMBER_FIELD }}
      />
    </div>
  )
}
