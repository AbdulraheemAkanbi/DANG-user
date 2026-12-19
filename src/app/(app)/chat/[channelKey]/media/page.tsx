import { SharedMediaConnected } from '@/components/chat/shared-media-connected'
import { decodeChannelKey } from '@/lib/chat/channel-route'
import { notFound } from 'next/navigation'

type PageProps = { params: Promise<{ channelKey: string }> }

export default async function ContactSharedMediaPage({ params }: PageProps) {
  const { channelKey } = await params
  const ref = decodeChannelKey(channelKey)
  if (!ref) notFound()
  return <SharedMediaConnected channelKey={channelKey} />
}