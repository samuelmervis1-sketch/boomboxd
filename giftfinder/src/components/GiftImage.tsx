import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { findImage } from '../lib/imageSearch'
import { GiftArt } from './GeneratedArt'
import type { GiftImage as GiftImageData } from '../lib/types'

type GiftImageProps = {
  query: string
  seed: string
  alt: string
  /**
   * Unsplash asks for a credit linking to the photographer. The card renders
   * it as plain text because an anchor can't live inside the card's button;
   * the detail view, which isn't a button, links it properly.
   */
  linkCredit?: boolean
}

const UTM = '?utm_source=gift_finder&utm_medium=referral'

/**
 * Photo when there is one, generated card art when there isn't. The art is
 * always painted underneath, so there is never a grey box or a broken-image
 * icon — the photo simply fades in on top if it arrives.
 */
export function GiftImage({ query, seed, alt, linkCredit }: GiftImageProps) {
  const [image, setImage] = useState<GiftImageData | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [shownQuery, setShownQuery] = useState(query)

  // Reset during render rather than in an effect when the gift changes under
  // us, so the old photo never flashes on the new card.
  if (shownQuery !== query) {
    setShownQuery(query)
    setImage(null)
    setLoaded(false)
  }

  useEffect(() => {
    let live = true
    findImage(query).then((found) => {
      if (live && found) setImage(found)
    })
    return () => {
      live = false
    }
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

      {image?.credit && loaded && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent px-3 pb-2 pt-6 text-[11px] text-white/80"
        >
          {linkCredit ? (
            <span>
              Photo by{' '}
              <a
                href={`${image.credit.link}${UTM}`}
                target="_blank"
                rel="noreferrer noopener"
                className="underline underline-offset-2 hover:text-white"
              >
                {image.credit.name}
              </a>{' '}
              on{' '}
              <a
                href={`https://unsplash.com${UTM}`}
                target="_blank"
                rel="noreferrer noopener"
                className="underline underline-offset-2 hover:text-white"
              >
                Unsplash
              </a>
            </span>
          ) : (
            <span>Photo by {image.credit.name} on Unsplash</span>
          )}
        </motion.div>
      )}
    </div>
  )
}
