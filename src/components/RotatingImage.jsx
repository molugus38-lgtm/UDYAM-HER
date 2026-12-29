import React, { useEffect, useState } from 'react'
import { cx } from '../utils'

// Keep every layer mounted so images are ready before the next crossfade.
// The interval belongs to the component, not to scrolling or user interaction.
export default function RotatingImage({ images = [], alt = '', className = '', interval = 1000 }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const imageCount = images.length

  useEffect(() => {
    setActiveIndex(0)
    if (imageCount < 2) return undefined
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % imageCount)
    }, interval)
    return () => window.clearInterval(timer)
  }, [imageCount, interval])

  if (!imageCount) return null

  return (
    <div
      className={cx('relative overflow-hidden', className)}
      data-rotating-image
      data-active-index={activeIndex}
      aria-live="off"
    >
      {images.map((image, index) => {
        const active = index === activeIndex
        return (
          <img
            key={image.src}
            src={image.src}
            alt={active ? image.alt || alt : ''}
            aria-hidden={active ? undefined : true}
            decoding="async"
            className={cx(
              'absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out motion-reduce:transition-none',
              active ? 'opacity-100' : 'opacity-0 pointer-events-none',
            )}
          />
        )
      })}
    </div>
  )
}
