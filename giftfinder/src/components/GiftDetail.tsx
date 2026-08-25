import { useEffect } from 'react'
import { motion } from 'motion/react'
import { GiftImage } from './GiftImage'
import type { Gift } from '../lib/types'
import { spring, springTight } from '../lib/motion'

type GiftDetailProps = {
  gift: Gift
  name: string
  onClose: () => void
}

export function GiftDetail({ gift, name, onClose }: GiftDetailProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4 sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="fixed inset-0 bg-canvas/70 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      <motion.div
        layoutId={`card-${gift.name}`}
        className="relative z-10 my-auto w-full max-w-lg overflow-hidden rounded-card"
        style={{ backgroundColor: 'var(--gf-surface)', boxShadow: 'var(--gf-shadow-lift)' }}
      >
        <motion.div layoutId={`image-${gift.name}`} className="relative aspect-16/10 overflow-hidden">
          <GiftImage query={gift.imageQuery} seed={gift.name} alt={gift.name} linkCredit />
        </motion.div>

        <div className="flex flex-col gap-5 p-7">
          <div className="flex items-start justify-between gap-4">
            <motion.h2
              layoutId={`title-${gift.name}`}
              className="display-type text-3xl leading-tight text-ink"
            >
              {gift.name}
            </motion.h2>
            <span className="mt-1 shrink-0 rounded-chip bg-accent-tint px-3 py-1 text-sm text-accent">
              {gift.priceRange}
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.1 }}
            className="flex flex-col gap-5"
          >
            <p className="text-base leading-relaxed text-ink-soft">{gift.description}</p>

            <div className="rounded-2xl bg-inset p-5">
              <p className="text-micro font-medium uppercase text-ink-faint">
                Why this fits {name}
              </p>
              <p className="mt-2.5 text-base leading-relaxed text-ink">{gift.whyItFits}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <ShopLink
                href={`https://www.google.com/search?tbm=shop&q=${encodeURIComponent(gift.searchQuery)}`}
                label="Find it"
                primary
              />
              <ShopLink
                href={`https://www.etsy.com/search?q=${encodeURIComponent(gift.searchQuery)}`}
                label="Try Etsy"
              />
            </div>
          </motion.div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-canvas/80 text-ink backdrop-blur transition-colors hover:bg-canvas"
        >
          ×
        </button>
      </motion.div>
    </motion.div>
  )
}

function ShopLink({ href, label, primary }: { href: string; label: string; primary?: boolean }) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={springTight}
      className="inline-flex items-center gap-2 rounded-chip px-6 py-3 text-sm font-medium"
      style={
        primary
          ? { backgroundColor: 'var(--gf-accent)', color: 'var(--gf-accent-ink)', boxShadow: 'var(--gf-shadow-accent)' }
          : { backgroundColor: 'var(--gf-inset)', color: 'var(--gf-ink-soft)' }
      }
    >
      {label}
      <span aria-hidden>↗</span>
    </motion.a>
  )
}
