import type { Channel, LocalMessage, UserResponse } from 'stream-chat'
import { nsToDate } from 'stream-chat'

import {
  extractSingleDangLink,
  readMessageLinkPreview,
  type DangLinkKind,
} from '@/lib/chat/dang-link-preview'
import { hashColor, initialsFromName } from '@/lib/chat-display-utils'
import type { ChatMessage } from '@/lib/chat-data'

function formatTime(iso?: string | Date): string {
  if (!iso) return ''
  const d = typeof iso === 'string' ? new Date(iso) : iso
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function userName(user?: UserResponse | null): string {
  return user?.name || user?.id || 'Member'
}

function extractIdFromPreviewPath(path: string, kind: DangLinkKind): string {
  const segments = path.split('/').filter(Boolean)
  if (kind === 'post') return segments[segments.length - 1] ?? ''
  if (kind === 'event') return segments[1] ?? ''
  return segments[1] ?? segments[0] ?? ''
}

function isOutboundBubble(message: ChatMessage): boolean {
  if (message.kind === 'text-out') return true
  if (message.kind === 'link-preview') return message.outbound
  if (message.kind === 'link-card-out') return true
  return false
}

function createdAt(msg: LocalMessage): string | Date | undefined {
  const raw = msg.created_at
  if (typeof raw === 'string') return raw
  return undefined
}

function streamTimeMs(at: string | Date | undefined | null): number {
  if (!at) return 0
  const d =
    typeof at === 'string'
      ? new Date(at)
      : at instanceof Date
        ? at
        : nsToDate(at as never)
  const ms = d.getTime()
  return Number.isFinite(ms) ? ms : 0
}

function messageTimeMs(msg: LocalMessage): number {
  return streamTimeMs(createdAt(msg))
}

function isOutboundRead(
  channel: Channel | undefined,
  currentUserId: string,
  msg: LocalMessage,
): boolean {
  if (!channel) return false
  const reads = channel.state.read ?? {}
  const otherId = Object.keys(channel.state.members || {}).find(
    (id) => id !== currentUserId,
  )
  if (!otherId) return false
  const entry = reads[otherId]
  if (!entry?.last_read) return false
  const readMs = streamTimeMs(entry.last_read as unknown as string | Date | undefined)
  if (!readMs) return false
  return readMs >= messageTimeMs(msg)
}

export function streamMessageToUi(
  msg: LocalMessage,
  currentUserId: string,
): ChatMessage | null {
  if (msg.type === 'deleted' || msg.deleted_at) return null
  if (msg.type === 'system') return null

  const customType = (msg as { custom_type?: string }).custom_type
  if (customType === 'call_ended') {
    return {
      id: msg.id,
      kind: 'audio-call-ended',
      time: formatTime(createdAt(msg)),
      duration: 'Call',
    }
  }

  const out = msg.user?.id === currentUserId
  const text = msg.text?.trim() || ''
  if (!text) return null

  const embeddedPreview = readMessageLinkPreview(msg)
  const parsedLink = extractSingleDangLink(text)
  if (embeddedPreview || parsedLink) {
    const linkMsg: ChatMessage = {
      id: msg.id,
      kind: 'link-preview',
      time: formatTime(createdAt(msg)),
      outbound: out,
      parsed:
        parsedLink
        ?? {
          kind: embeddedPreview!.kind,
          id: extractIdFromPreviewPath(
            embeddedPreview!.path,
            embeddedPreview!.kind,
          ),
          path: embeddedPreview!.path,
          originalUrl: embeddedPreview!.path,
        },
      preview: embeddedPreview ?? undefined,
    }
    return linkMsg
  }

  if (out) {
    return {
      id: msg.id,
      kind: 'text-out',
      time: formatTime(createdAt(msg)),
      text,
    }
  }

  const sender = userName(msg.user)
  const image = msg.user?.image
  return {
    id: msg.id,
    kind: 'text-in',
    sender,
    senderInitials: initialsFromName(sender),
    senderColor: hashColor(msg.user?.id || sender),
    senderAvatarUrl:
      typeof image === 'string' && image.trim() ? image.trim() : undefined,
    time: formatTime(createdAt(msg)),
    text,
  }
}

function markLastOutboundReceipt(
  messages: ChatMessage[],
  channel: Channel | undefined,
  currentUserId: string,
  rawMessages: LocalMessage[],
): ChatMessage[] {
  const byId = new Map(rawMessages.map((m) => [m.id, m]))
  let lastOutIndex = -1
  for (let i = messages.length - 1; i >= 0; i--) {
    if (isOutboundBubble(messages[i])) {
      lastOutIndex = i
      break
    }
  }
  if (lastOutIndex < 0) return messages

  const last = messages[lastOutIndex]
  if (!isOutboundBubble(last)) return messages

  const raw = byId.get(last.id)
  const receipt =
    raw && isOutboundRead(channel, currentUserId, raw) ? 'read' : 'sent'

  return messages.map((m, i) => {
    if (i !== lastOutIndex || !isOutboundBubble(m)) return m
    if (m.kind === 'text-out' || m.kind === 'link-preview') {
      return { ...m, receipt }
    }
  if (m.kind === 'link-card-out') {
      return { ...m, receipt }
    }
    return m
  })
}

export function mapChannelMessages(
  messages: LocalMessage[],
  currentUserId: string,
  channel?: Channel,
): ChatMessage[] {
  const out: ChatMessage[] = []
  for (const msg of messages) {
    const ui = streamMessageToUi(msg, currentUserId)
    if (ui) out.push(ui)
  }
  return markLastOutboundReceipt(out, channel, currentUserId, messages)
}