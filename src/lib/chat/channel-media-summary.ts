import type { Channel } from 'stream-chat'

export type ChannelMediaSummary = {
  images: string[]
  docs: { url: string; title: string }[]
  links: string[]
}

export function collectChannelMediaFromMessages(
  messages: { text?: string; attachments?: { type?: string; image_url?: string; asset_url?: string; thumb_url?: string; title?: string }[] }[],
): ChannelMediaSummary {
  const images: string[] = []
  const docs: { url: string; title: string }[] = []
  const linkSet = new Set<string>()

  for (const msg of messages) {
    const text = msg.text?.trim() || ''
    const urlMatch = text.match(/https?:\/\/\S+/g)
    if (urlMatch) {
      for (const u of urlMatch) linkSet.add(u.replace(/[),.]+$/, ''))
    }
    for (const att of msg.attachments || []) {
      const type = att.type || ''
      const url =
        att.image_url
        || att.asset_url
        || att.thumb_url
        || ''
      if (!url) continue
      if (type === 'image') images.push(url)
      else if (type === 'video' && att.thumb_url) images.push(att.thumb_url)
      else if (type === 'file') {
        docs.push({
          url,
          title: typeof att.title === 'string' ? att.title : 'Document',
        })
      }
    }
  }

  return {
    images: images.reverse(),
    docs: docs.reverse(),
    links: Array.from(linkSet).reverse(),
  }
}

const DEFAULT_MESSAGE_PAGE = 50

export function summarizeChannelMedia(channel: Channel): ChannelMediaSummary {
  const items = channel.messagePaginator?.items ?? []
  return collectChannelMediaFromMessages(items)
}

export async function ensureChannelMessagesLoaded(
  channel: Channel,
  limit = DEFAULT_MESSAGE_PAGE,
): Promise<void> {
  const items = channel.messagePaginator?.items ?? []
  if (items.length === 0) {
    await channel.query({ messages: { limit } })
  }
}

/** Fetch older messages; returns whether the channel message list grew. */
export async function loadOlderChannelMessages(
  channel: Channel,
  limit = DEFAULT_MESSAGE_PAGE,
): Promise<boolean> {
  const items = channel.messagePaginator?.items ?? []
  const oldest = items[items.length - 1]
  if (!oldest?.id) return false
  const before = items.length
  await channel.query({ messages: { limit, id_lt: oldest.id } })
  const after = channel.messagePaginator?.items ?? []
  return after.length > before
}

export async function loadChannelMediaSummary(
  channel: Channel,
  limit = DEFAULT_MESSAGE_PAGE,
): Promise<ChannelMediaSummary> {
  await ensureChannelMessagesLoaded(channel, limit)
  return summarizeChannelMedia(channel)
}