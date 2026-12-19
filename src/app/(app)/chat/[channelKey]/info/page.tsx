import { notFound } from 'next/navigation'

import { ContactInfoConnected } from '@/components/chat/contact-info-connected'
import { decodeChannelKey } from '@/lib/chat/channel-route'

type PageProps = { params: Promise<{ channelKey: string }> }

export default async function ContactInfoPage({ params }: PageProps) {
  const { channelKey } = await params
  const ref = decodeChannelKey(channelKey)
  if (!ref) notFound()
  return <ContactInfoConnected channelRef={ref} />
}