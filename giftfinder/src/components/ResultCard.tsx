import { motion } from 'motion/react'
import { GiftImage } from './GiftImage'
import type { Gift } from '../lib/types'
import { spring, STAGGER } from '../lib/motion'

type ResultCardProps = {
  gift: Gift
  index: number
  onOpen: () => void
}

export function ResultCard({ gift, index, onOpen }: ResultCardProps) {
  return (
    <motion.button
      type="button"
      layoutId={`card-${gift.name}`}
      onClick={onOpen}
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring, delay: index * STAGGER }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.985 }}
      className="group flex w-full flex-col overflow-hidden rounded-card text-left"
      style={{ backgroundColor: 'var(--gf-surface)', boxShadow: 'var(--gf-shadow-rest)' }}
    >
      <motion.div layoutId={`image-${gift.name}`} className="relative aspect-16/10 overflow-hidden sm:aspect-4/3">
        <GiftImage query={gift.imageQuery} seed={gift.name} alt="" />
      </motion.div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <motion.h3 layoutId={`title-${gift.name}`} className="text-base font-medium text-ink">
            {gift.name}
          </motion.h3>
          <span className="shrink-0 text-sm text-ink-faint">{gift.priceRange}</span>
        </div>
        <p className="text-sm leading-relaxed text-ink-soft">{gift.whyItFits}</p>
      </div>
    </motion.button>
  )
}
