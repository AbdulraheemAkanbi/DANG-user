'use client'

import { notFound } from 'next/navigation'
import { use } from 'react'

import { ContactInfoConnected } from '@/components/chat/contact-info-connected'
import { decodeChannelKey } from '@/lib/chat/channel-route'

type PageProps = { params: Promise<{ channelKey: string }> }

export default function ContactInfoPage({ params }: PageProps) {
  const { channelKey } = use(params)
  const ref = decodeChannelKey(channelKey)
  if (!ref) notFound()
  return <ContactInfoConnected channelRef={ref} />
}