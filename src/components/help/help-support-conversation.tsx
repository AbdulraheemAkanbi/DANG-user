'use client'

import * as React from 'react'
import { FileText, Headphones, Paperclip, Send } from 'lucide-react'

import type { SupportAttachment, SupportMessage } from '@/types/help'
import { cn } from '@/lib/utils'

type HelpSupportConversationProps = {
  messages: SupportMessage[]
  resolved?: boolean
  onSend?: (body: string) => void
  onReopen?: () => void
  onOpenAttachment?: (attachmentId: string) => void | Promise<void>
  sending?: boolean
  disabled?: boolean
  /** Match a tall sibling column (request detail sidebar). */
  fillHeight?: boolean
  className?: string
}

function MessageAttachments({
  items,
  isUser,
  onOpenAttachment,
}: {
  items: SupportAttachment[]
  isUser: boolean
  onOpenAttachment?: (attachmentId: string) => void | Promise<void>
}) {
  return (
    <ul className={cn('mt-2 space-y-2', items.length > 0 && 'pt-0.5')}>
      {items.map((file) => (
        <li key={file.id}>
          <button
            type="button"
            onClick={() => void onOpenAttachment?.(file.id)}
            disabled={!onOpenAttachment}
            className={cn(
              'flex w-full max-w-[240px] items-center gap-2 rounded-xl px-3 py-2 text-left text-xs transition-opacity',
              isUser
                ? 'bg-white/15 text-white hover:bg-white/20'
                : 'border border-neutral-border bg-neutral-white hover:bg-neutral-surface',
              !onOpenAttachment && 'cursor-default opacity-80',
            )}
          >
            {file.contentType?.startsWith('image/') ? (
              <Paperclip className="size-4 shrink-0 opacity-90" />
            ) : (
              <FileText className="size-4 shrink-0 opacity-90" />
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{file.name}</span>
              <span className={cn('block truncate', isUser ? 'text-white/80' : 'text-neutral-secondary')}>
                {file.size}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export const HelpSupportConversation = React.memo(
  function HelpSupportConversation({
    messages,
    resolved,
    onSend,
    onReopen,
    onOpenAttachment,
    sending,
    disabled,
    fillHeight,
    className,
  }: HelpSupportConversationProps) {
    const [text, setText] = React.useState('')
    let lastDate = ''

    const submit = () => {
      const body = text.trim()
      if (!body || !onSend || sending || disabled) return
      onSend(body)
      setText('')
    }

    return (
      <div
        className={cn(
          'flex flex-col rounded-[20px] border border-neutral-border bg-neutral-white',
          fillHeight
            ? 'h-full min-h-0 max-h-full overflow-hidden'
            : 'max-h-[min(72vh,720px)] min-h-[420px] overflow-hidden',
          className,
        )}
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-neutral-border px-4 py-3">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary-100 text-primary-600">
            <Headphones className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold">Support Team</span>
            <span className="text-xs text-emerald-600">Online</span>
          </span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 py-4">
          {messages.length === 0 ? (
            <p className="text-center text-sm text-neutral-secondary">
              No messages yet. Our team will reply here soon.
            </p>
          ) : null}
          {messages.map((m, i) => {
            const prev = messages[i - 1]
            const showDate = m.dateLabel && m.dateLabel !== lastDate
            if (m.dateLabel) lastDate = m.dateLabel
            const isUser = m.from === 'user'
            const attachments = m.attachments ?? []
            const sameSenderAsPrev =
              Boolean(prev) && prev.from === m.from && !showDate
            return (
              <React.Fragment key={m.id}>
                {showDate ? (
                  <div
                    className={cn(
                      'text-center text-xs text-neutral-placeholder',
                      i > 0 && 'mt-4',
                    )}
                  >
                    {m.dateLabel}
                  </div>
                ) : null}
                <div
                  className={cn(
                    'flex w-full max-w-[85%] flex-col',
                    isUser ? 'ml-auto items-end' : 'mr-auto items-start',
                    showDate
                      ? 'mt-2'
                      : i > 0 && (sameSenderAsPrev ? 'mt-1.5' : 'mt-4'),
                  )}
                >
                  <div
                    className={cn(
                      'max-w-full rounded-2xl px-4 py-2.5 text-sm',
                      isUser
                        ? 'bg-primary-500 text-white'
                        : 'border border-neutral-border bg-neutral-surface text-neutral-dark',
                    )}
                  >
                    {m.text ? (
                      <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    ) : null}
                    {attachments.length > 0 ? (
                      <MessageAttachments
                        items={attachments}
                        isUser={isUser}
                        onOpenAttachment={onOpenAttachment}
                      />
                    ) : null}
                    {m.time ? (
                      <span
                        className={cn(
                          'mt-1.5 block text-right text-[10px] leading-none',
                          isUser ? 'text-white/75' : 'text-neutral-placeholder',
                        )}
                      >
                        {m.time}
                      </span>
                    ) : null}
                  </div>
                </div>
              </React.Fragment>
            )
          })}
        </div>

        {resolved ? (
          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
            Marked as resolved by Support Team
            {onReopen ? (
              <button
                type="button"
                onClick={onReopen}
                className="font-semibold text-primary-600"
              >
                Reopen
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="flex shrink-0 items-end gap-2 border-t border-neutral-border px-3 py-3">
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full hover:bg-neutral-surface"
            aria-label="Attach"
            disabled
            title="Attachments coming soon in chat"
          >
            <Paperclip className="size-5 text-neutral-placeholder" />
          </button>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
            disabled={disabled || resolved}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            className="min-h-10 flex-1 rounded-full border border-neutral-border px-4 text-sm outline-none focus:border-primary-400 disabled:bg-neutral-surface"
          />
          <button
            type="button"
            onClick={submit}
            disabled={disabled || resolved || sending || !text.trim()}
            className="inline-flex size-10 items-center justify-center rounded-full bg-primary-500 text-white disabled:opacity-50"
            aria-label="Send"
          >
            <Send className="size-4" />
          </button>
        </div>
      </div>
    )
  },
)