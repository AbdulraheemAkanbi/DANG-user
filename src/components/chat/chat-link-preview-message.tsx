'use client'

import * as React from 'react'

import { ChatLinkPreviewCard, previewCardProps } from '@/components/chat/chat-link-preview-card'
import { useDangLinkPreview } from '@/hooks/use-dang-link-preview'
import type { ChatMessage } from '@/lib/chat-data'

type LinkPreviewMessage = Extract<ChatMessage, { kind: 'link-preview' }>

export const ChatLinkPreviewMessage = React.memo(function ChatLinkPreviewMessage({
  message,
}: {
  message: LinkPreviewMessage
}) {
  const embedded = message.preview
  const query = useDangLinkPreview(embedded ? null : message.parsed)
  const preview = embedded ?? query.data

  if (!preview && query.isError) {
    return (
      <p
        className={
          message.outbound
            ? 'text-right text-sm text-primary-600'
            : 'text-sm text-neutral-secondary'
        }
      >
        <a href={message.parsed.path} className="underline">
          {message.parsed.originalUrl}
        </a>
      </p>
    )
  }

  const card = preview
    ? previewCardProps(preview)
    : {
        title: '',
        path: message.parsed.path,
        imageTone: 'from-violet-400 to-purple-600',
      }

  return (
    <ChatLinkPreviewCard
      {...card}
      outbound={message.outbound}
      receipt={message.outbound ? message.receipt : undefined}
      loading={!preview && query.isLoading}
    />
  )
})