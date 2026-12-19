import type { Channel, LocalMessage, UserResponse } from 'stream-chat'
import { nsToDate } from 'stream-chat'

import {
  extractSingleDangLink,
  readMessageLinkPreview,
  type DangLinkKind,
} from '@/lib/chat/dang-link-preview'
import { hashColor, initialsFromName } from '@/lib/chat-display-utils'
import type { ChatMediaItem, ChatMessage } from '@/lib/chat-data'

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

function formatAttachmentDuration(seconds?: number): string {
  if (seconds === undefined || !Number.isFinite(seconds) || seconds < 0) {
    return '00:00'
  }
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function isOutboundBubble(message: ChatMessage): boolean {
  if (message.kind === 'text-out' || message.kind === 'media-out') return true
  if (message.kind === 'voice-note-out') return true
  if (message.kind === 'link-preview') return message.outbound
  if (message.kind === 'link-card-out') return true
  return false
}

function attachmentFields(
  att: NonNullable<LocalMessage['attachments']>[number],
): {
  mime?: string
  audioUrl?: string
  durationSec?: number
} {
  const raw = att as unknown as Record<string, unknown>
  const mime = typeof raw.mime_type === 'string' ? raw.mime_type : undefined
  const audioUrl =
    typeof raw.audio_url === 'string' ? raw.audio_url : undefined
  const durRaw = raw.duration
  const durationSec =
    typeof durRaw === 'number'
      ? durRaw
      : typeof durRaw === 'string'
        ? Number.parseFloat(durRaw)
        : undefined
  return { mime, audioUrl, durationSec }
}

function isAudioAttachment(att: NonNullable<LocalMessage['attachments']>[number]): boolean {
  const attType = att.type || ''
  if (attType === 'audio') return true
  const { mime } = attachmentFields(att)
  if (mime?.startsWith('audio/')) return true
  const title = typeof att.title === 'string' ? att.title.toLowerCase() : ''
  return /\.(mp3|m4a|wav|webm|ogg|aac)$/.test(title)
}

function mapVisualAttachment(
  att: NonNullable<LocalMessage['attachments']>[number],
): ChatMediaItem | null {
  const attType = att.type || 'file'
  const title =
    (typeof att.title === 'string' && att.title.trim())
    || (typeof att.fallback === 'string' && att.fallback.trim())
    || undefined

  if (attType === 'image') {
    const url =
      att.image_url
      || att.thumb_url
      || att.asset_url
      || ''
    if (!url) return null
    return { url, mediaType: 'image', title }
  }
  if (attType === 'video') {
    const url = att.asset_url || att.image_url || ''
    if (!url) return null
    return { url, mediaType: 'video', title }
  }
  const url = att.asset_url || att.image_url || ''
  if (!url) return null
  return {
    url,
    mediaType: 'file',
    title: title || 'File',
  }
}

function mapStreamAttachments(
  msg: LocalMessage,
  out: boolean,
): ChatMessage | null {
  const list = msg.attachments
  if (!list?.length) return null

  if (list.length === 1 && isAudioAttachment(list[0])) {
    const att = list[0]
    const { audioUrl, durationSec } = attachmentFields(att)
    const url = att.asset_url || audioUrl || ''
    if (!url) return null
    return {
      id: msg.id,
      kind: out ? 'voice-note-out' : 'voice-note-in',
      time: formatTime(createdAt(msg)),
      duration: formatAttachmentDuration(durationSec),
      url,
    }
  }

  const mediaItems: ChatMediaItem[] = []
  for (const att of list) {
    if (isAudioAttachment(att)) continue
    const item = mapVisualAttachment(att)
    if (item) mediaItems.push(item)
  }
  if (mediaItems.length === 0) return null

  const first = mediaItems[0]
  const caption = msg.text?.trim() || undefined

  return {
    id: msg.id,
    kind: out ? 'media-out' : 'media-in',
    time: formatTime(createdAt(msg)),
    mediaType: first.mediaType,
    url: first.url,
    title: first.mediaType === 'file' ? first.title : undefined,
    mediaItems,
    caption,
  }
}

function createdAt(msg: LocalMessage): string | Date | undefined {
  const raw = msg.created_at
  if (typeof raw === 'string') return raw
  if (!raw) return undefined
  return nsToDate(raw as never)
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
  if (!entry) return false

  const lastReadId = entry.last_read_message_id
  if (lastReadId && msg.id) {
    const items = channel.messagePaginator?.items ?? []
    const readIdx = items.findIndex((m) => m.id === lastReadId)
    const msgIdx = items.findIndex((m) => m.id === msg.id)
    if (readIdx >= 0 && msgIdx >= 0) return readIdx >= msgIdx
  }

  if (!entry.last_read) return false
  const readMs = streamTimeMs(entry.last_read as unknown as string | Date | undefined)
  const msgMs = messageTimeMs(msg)
  if (!readMs || !msgMs) return false
  return readMs >= msgMs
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
  const attachmentMsg = mapStreamAttachments(msg, out)
  if (attachmentMsg) return attachmentMsg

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
  readReceiptsEnabled: boolean,
): ChatMessage[] {
  if (!readReceiptsEnabled) return messages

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
    if (
      m.kind === 'text-out'
      || m.kind === 'media-out'
      || m.kind === 'voice-note-out'
      || m.kind === 'link-preview'
    ) {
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
  readReceiptsEnabled = true,
): ChatMessage[] {
  const out: ChatMessage[] = []
  for (const msg of messages) {
    const ui = streamMessageToUi(msg, currentUserId)
    if (ui) out.push(ui)
  }
  return markLastOutboundReceipt(
    out,
    channel,
    currentUserId,
    messages,
    readReceiptsEnabled,
  )
}