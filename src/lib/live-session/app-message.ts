import type { LiveChatMessage } from '@/lib/live-session/types'

export type LiveAppChatPayload = {
  kind: 'chat'
  id: string
  text: string
  authorName: string
  sentAt: string
  audience: 'everyone'
}

export type LiveAppReactionPayload = {
  kind: 'reaction'
  id: string
  emoji: string
  authorName: string
  sentAt: string
  audience: 'everyone'
}

export type LiveFloatingReaction = {
  id: string
  emoji: string
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v)
}

function legacyChatToMessage(data: Record<string, unknown>): LiveChatMessage | null {
  const text = typeof data.text === 'string' ? data.text : typeof data.message === 'string' ? data.message : ''
  if (!text.trim()) return null
  const id =
    typeof data.id === 'string' ? data.id : crypto.randomUUID()
  const authorName =
    typeof data.authorName === 'string'
      ? data.authorName
      : typeof data.name === 'string'
        ? data.name
        : 'Guest'
  const sentAt =
    typeof data.sentAt === 'string'
      ? data.sentAt
      : typeof data.date === 'string'
        ? data.date
        : ''
  return { id, authorName, text, sentAt }
}

export type LiveMuteSignal = {
  targetSessionId: string
  muted: boolean
}

export function parseLiveAppMessage(data: unknown): {
  chat?: LiveChatMessage
  reaction?: LiveFloatingReaction
  mute?: LiveMuteSignal
} {
  if (!isRecord(data)) return {}

  if (data.type === 'mute') {
    const target =
      typeof data.target === 'string'
        ? data.target
        : typeof data.sessionId === 'string'
          ? data.sessionId
          : ''
    if (!target) return {}
    return {
      mute: {
        targetSessionId: target,
        muted: data.muted !== false,
      },
    }
  }

  if (data.kind === 'chat') {
    const text = typeof data.text === 'string' ? data.text : ''
    if (!text.trim()) return {}
    return {
      chat: {
        id: typeof data.id === 'string' ? data.id : crypto.randomUUID(),
        authorName:
          typeof data.authorName === 'string' ? data.authorName : 'Guest',
        text,
        sentAt: typeof data.sentAt === 'string' ? data.sentAt : '',
      },
    }
  }

  if (data.kind === 'reaction') {
    const emoji = typeof data.emoji === 'string' ? data.emoji : ''
    if (!emoji) return {}
    return {
      reaction: {
        id: typeof data.id === 'string' ? data.id : crypto.randomUUID(),
        emoji,
      },
    }
  }

  if (data.type === 'chat') {
    const chat = legacyChatToMessage(data)
    return chat ? { chat } : {}
  }

  if (data.event === 'chat-msg') {
    const chat = legacyChatToMessage(data)
    return chat ? { chat } : {}
  }

  return {}
}

export function formatLiveSentAt(date = new Date()): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}