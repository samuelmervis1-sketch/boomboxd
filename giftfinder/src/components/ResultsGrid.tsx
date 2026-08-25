import { motion } from 'motion/react'
import { ResultCard } from './ResultCard'
import type { Gift } from '../lib/types'

type ResultsGridProps = {
  gifts: Gift[]
  onOpen: (gift: Gift) => void
}

export function ResultsGrid({ gifts, onOpen }: ResultsGridProps) {
  return (
    <motion.div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {gifts.map((gift, i) => (
        <ResultCard key={gift.name} gift={gift} index={i} onOpen={() => onOpen(gift)} />
      ))}
    </motion.div>
  )
}
