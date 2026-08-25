import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { findImage } from '../lib/imageSearch'
import { GiftArt } from './GeneratedArt'
import type { GiftImage as GiftImageData } from '../lib/types'

type GiftImageProps = {
  query: string
  seed: string
  alt: string
  onCredit?: (credit: GiftImageData['credit']) => void
}

/**
 * Photo when there is one, generated card art when there isn't. The art is
 * always painted underneath, so there is never a grey box or a broken-image
 * icon — the photo simply fades in on top if it arrives.
 */
export function GiftImage({ query, seed, alt, onCredit }: GiftImageProps) {
  const [image, setImage] = useState<GiftImageData | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let live = true
    findImage(query).then((found) => {
      if (!live || !found) return
      setImage(found)
      onCredit?.(found.credit)
    })
    return () => {
      live = false
    }
    // onCredit is a fresh closure each render; the query is the real input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  return (
    <div className="absolute inset-0 overflow-hidden">
      <GiftArt seed={seed} />
      {image && (
        <motion.img
          src={image.url}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setImage(null)}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: loaded ? 1 : 0, scale: loaded ? 1 : 1.04 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  )
}
