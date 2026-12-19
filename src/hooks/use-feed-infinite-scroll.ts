'use client'

import * as React from 'react'

const SCROLL_THRESHOLD = 0.75

type UseFeedInfiniteScrollOptions = {
  enabled?: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => void
}

/** Fetches the next feed page when the user has scrolled ~75% of the document. */
export function useFeedInfiniteScroll({
  enabled = true,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: UseFeedInfiniteScrollOptions) {
  const fetchNextPageRef = React.useRef(fetchNextPage)
  fetchNextPageRef.current = fetchNextPage

  React.useEffect(() => {
    if (!enabled || !hasNextPage) return

    let ticking = false

    const tryFetch = () => {
      ticking = false
      if (isFetchingNextPage || !hasNextPage) return

      const doc = document.documentElement
      const scrollHeight = doc.scrollHeight - window.innerHeight
      if (scrollHeight <= 0) return

      const ratio = window.scrollY / scrollHeight
      if (ratio >= SCROLL_THRESHOLD) {
        fetchNextPageRef.current()
      }
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(tryFetch)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    return () => window.removeEventListener('scroll', onScroll)
  }, [enabled, hasNextPage, isFetchingNextPage])
}