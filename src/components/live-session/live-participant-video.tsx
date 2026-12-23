'use client'

import * as React from 'react'

export function LiveParticipantVideo({
  track,
  className,
}: {
  track: MediaStreamTrack | null | undefined
  className?: string
}) {
  const ref = React.useRef<HTMLVideoElement>(null)

  React.useEffect(() => {
    const el = ref.current
    if (!el || !track) {
      if (el) el.srcObject = null
      return
    }
    const stream = new MediaStream([track])
    el.srcObject = stream
    void el.play().catch(() => {})
    return () => {
      el.srcObject = null
    }
  }, [track])

  if (!track) return null

  return (
    <video
      ref={ref}
      playsInline
      muted
      className={className}
      aria-hidden
    />
  )
}