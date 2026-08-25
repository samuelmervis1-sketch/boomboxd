import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { springTight } from '../lib/motion'

type TextAnswerProps = {
  value: string
  placeholder: string
  multiline?: boolean
  onChange: (value: string) => void
  onSubmit: () => void
}

export function TextAnswer({ value, placeholder, multiline, onChange, onSubmit }: TextAnswerProps) {
  const ref = useRef<HTMLTextAreaElement>(null)

  // Grow to fit rather than scrolling inside a fixed box.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [value])

  return (
    <div className="w-full max-w-2xl">
      <motion.div
        className="rounded-card p-1"
        initial={false}
        whileFocus={{ scale: 1.005 }}
        transition={springTight}
      >
        <textarea
          ref={ref}
          value={value}
          rows={multiline ? 2 : 1}
          onChange={(e) => onChange(e.target.value.slice(0, 400))}
          onKeyDown={(e) => {
            // Enter advances; Shift+Enter is a newline.
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              onSubmit()
            }
          }}
          placeholder={placeholder}
          autoFocus
          className="w-full resize-none bg-transparent text-2xl leading-snug text-ink caret-accent outline-none placeholder:text-ink-faint sm:text-3xl"
        />
      </motion.div>
      <div className="mt-4 h-px w-full bg-line" />
      <p className="mt-3 text-sm text-ink-faint">
        {multiline ? 'Enter to continue · Shift + Enter for a new line' : 'Enter to continue'}
      </p>
    </div>
  )
}
