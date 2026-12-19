import type { Channel } from 'stream-chat'
import { nsToDate } from 'stream-chat'

import { hashColor, initialsFromName } from '@/lib/chat-display-utils'

function channelData(channel: Channel): Record<string, unknown> {
  return (channel.data || {}) as Record<string, unknown>
}

function pickChannelName(channel: Channel): string {
  const data = channelData(channel)
  const name = typeof data.name === 'string' ? data.name.trim() : ''
  if (name) return name
  const members = Object.values(channel.state.members || {})
  const others = members.filter((m) => m.user?.id !== channel._client.userID)
  if (others.length === 1) {
    return others[0]?.user?.name || others[0]?.user?.id || 'Chat'
  }
  return 'Group chat'
}

export function channelDisplayTitle(channel: Channel): string {
  return pickChannelName(channel)
}

function otherMemberUser(channel: Channel, userId: string) {
  const members = Object.values(channel.state.members || {})
  return members.find((m) => m.user?.id !== userId)?.user
}

export function channelDisplaySubtitle(channel: Channel, userId: string): string {
  const other = otherMemberUser(channel, userId)
  if (!other) return ''
  const username = (other as { username?: string }).username?.trim()
  if (username) {
    return `@${username.replace(/^@/, '')}`
  }
  const name = other.name?.trim()
  if (name) return name
  return ''
}

export function channelIsDm(channel: Channel): boolean {
  const count = Object.keys(channel.state.members || {}).length
  const data = channelData(channel)
  if (data.is_inner_circle === true || data.dang_chat_kind === 'inner_circle') {
    return false
  }
  return channel.type === 'messaging' && count <= 2
}

export function channelIsInnerCircle(channel: Channel): boolean {
  const data = channelData(channel)
  if (data.is_inner_circle === true || data.dang_chat_kind === 'inner_circle') {
    return true
  }
  const name = typeof data.name === 'string' ? data.name.toLowerCase() : ''
  return name.includes('inner circle')
}

export function channelAvatarMeta(
  channel: Channel,
  userId: string,
): {
  initials: string
  color: string
  online?: boolean
  imageUrl?: string
} {
  const title = channelDisplayTitle(channel)
  const other = otherMemberUser(channel, userId)
  const online = other?.online
  const image = other?.image
  return {
    initials: initialsFromName(other?.name || title),
    color: hashColor(other?.id || channel.id || title),
    online: online ?? undefined,
    imageUrl: typeof image === 'string' && image.trim() ? image.trim() : undefined,
  }
}

export function channelPreviewText(channel: Channel): string {
  const items = channel.messagePaginator?.items ?? []
  const last = items[items.length - 1]
  return last?.text?.trim() || 'No messages yet'
}

export function channelPreviewTime(channel: Channel): string {
  const at =
    channel.data?.last_message_at
    || channelData(channel).updated_at
  if (!at) return ''
  const d = typeof at === 'string' ? new Date(at) : nsToDate(at as never)
  if (Number.isNaN(d.getTime())) return ''
  const now = new Date()
  const sameDay =
    d.getDate() === now.getDate()
    && d.getMonth() === now.getMonth()
    && d.getFullYear() === now.getFullYear()
  if (sameDay) {
    return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  }
  return d.toLocaleDateString(undefined, { weekday: 'short' })
}

export function channelUnread(channel: Channel): number {
  return channel.countUnread() || 0
}