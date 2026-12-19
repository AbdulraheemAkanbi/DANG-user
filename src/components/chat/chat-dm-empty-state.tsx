'use client'

import * as React from 'react'

import { Avatar } from '@/components/ui/avatar'
import type { PersonalThread } from '@/lib/chat-data'

type ChatDmEmptyStateProps = {
  thread: PersonalThread
  onSayHi: (text: string) => void
  disabled?: boolean
}

function firstName(full: string): string {
  const part = full.trim().split(/\s+/)[0]
  return part || 'there'
}

export function ChatDmEmptyState({
  thread,
  onSayHi,
  disabled,
}: ChatDmEmptyStateProps) {
  const name = firstName(thread.name)
  const prompts = React.useMemo(
    () => [
      `👋 Hi ${name}!`,
      'Loved your post on leadership',
      'Are you going to the summit?',
    ],
    [name],
  )

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-8 text-center">
      <p className="text-2xl" aria-hidden>
        👋
      </p>
      <Avatar
        initials={thread.initials}
        color={thread.color}
        src={thread.avatarUrl}
        size="lg"
        className="mt-3 size-20 text-lg"
      />
      <h2 className="mt-4 text-lg font-bold text-neutral-black">{thread.name}</h2>
      <p className="mt-1 max-w-sm text-sm text-neutral-secondary">
        {thread.handle ? (
          <span>{thread.handle.replace(/^@/, '')} · </span>
        ) : null}
        Say hi to start your conversation with {name}.
      </p>
      <div className="mt-6 flex w-full max-w-md flex-col gap-2">
        {prompts.map((text) => (
          <button
            key={text}
            type="button"
            disabled={disabled}
            onClick={() => onSayHi(text)}
            className="rounded-2xl border border-neutral-border bg-neutral-white px-4 py-3 text-sm font-semibold text-neutral-dark shadow-sm transition-colors hover:bg-neutral-surface disabled:opacity-50"
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}