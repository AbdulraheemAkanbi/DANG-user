'use client'

import { Suspense, use } from 'react'
import { notFound } from 'next/navigation'

import {
  CallSessionView,
  decodeCallChannelKey,
} from '@/components/chat/call-session-view'

type PageProps = { params: Promise<{ channelKey: string }> }

function CallPageInner({ channelKey }: { channelKey: string }) {
  const ref = decodeCallChannelKey(channelKey)
  if (!ref) notFound()
  return <CallSessionView channelRef={ref} />
}

export default function ChatCallPage({ params }: PageProps) {
  const { channelKey } = use(params)
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="size-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        </div>
      }
    >
      <CallPageInner channelKey={channelKey} />
    </Suspense>
  )
}