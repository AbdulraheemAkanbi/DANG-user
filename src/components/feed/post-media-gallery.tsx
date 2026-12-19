'use client'

import * as React from 'react'
import Image from 'next/image'

import { cn } from '@/lib/utils'

const MAX_TILES = 3

type PostMediaGalleryProps = {
  urls: string[]
  className?: string
  sizes?: string
}

export const PostMediaGallery = React.memo(function PostMediaGallery({
  urls,
  className,
  sizes = '(max-width: 768px) 100vw, 600px',
}: PostMediaGalleryProps) {
  const list = React.useMemo(
    () => urls.map((u) => u.trim()).filter(Boolean),
    [urls],
  )

  if (list.length === 0) return null

  if (list.length === 1) {
    return (
      <div
        className={cn(
          'relative mt-3 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-neutral-surface',
          className,
        )}
      >
        <Image
          src={list[0]}
          alt=""
          fill
          className="object-cover"
          sizes={sizes}
        />
      </div>
    )
  }

  const visible = list.slice(0, MAX_TILES)
  const overflow = list.length - MAX_TILES

  return (
    <div
      className={cn(
        'mt-3 grid gap-2 overflow-hidden rounded-2xl',
        list.length === 2 ? 'grid-cols-2' : 'grid-cols-3',
        className,
      )}
    >
      {visible.map((src, index) => {
        const isLast = index === visible.length - 1
        const showMore = overflow > 0 && isLast

        return (
          <div
            key={`${src}-${index}`}
            className="relative aspect-[4/5] min-h-[120px] w-full bg-neutral-surface sm:aspect-square"
          >
            <Image
              src={src}
              alt=""
              fill
              className="object-cover"
              sizes={sizes}
            />
            {showMore ? (
              <div className="absolute inset-0 flex items-center justify-center bg-neutral-black/45 text-lg font-bold text-white">
                +{overflow}
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
})