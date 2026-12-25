import { Suspense } from 'react'
import { notFound } from 'next/navigation'

import { CallSessionView } from '@/components/chat/call-session-view'
import { decodeChannelKey } from '@/lib/chat/channel-route'

type PageProps = { params: Promise<{ channelKey: string }> }

export default async function ChatCallPage({ params }: PageProps) {
  const { channelKey } = await params
  const ref = decodeChannelKey(channelKey)
  if (!ref) notFound()

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="size-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        </div>
      }
    >
      <CallSessionView channelRef={ref} />
    </Suspense>
  )
}