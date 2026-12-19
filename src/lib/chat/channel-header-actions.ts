import type { AxiosInstance } from 'axios'
import type { Channel } from 'stream-chat'

import { getApiErrorMessage } from '@/lib/api-error'

export async function hideChatChannel(channel: Channel): Promise<void> {
  await channel.hide({ clear_history: true })
}

/** Member leave: REST when available, then Stream sync. */
export async function leaveGroupChannel(
  channel: Channel,
  userId: string,
  request?: AxiosInstance,
): Promise<void> {
  const channelId = channel.id
  if (!channelId) {
    throw new Error('Channel not found')
  }

  if (request) {
    try {
      await request.delete(
        `/chat/groups/${encodeURIComponent(channelId)}/members/me`,
      )
      try {
        await channel.stopWatching()
      } catch {
        /* already left */
      }
      return
    } catch (err) {
      const status =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { status?: number } }).response?.status
          : undefined
      if (status !== 404 && status !== 400) {
        throw new Error(getApiErrorMessage(err, 'Could not leave circle'))
      }
    }
  }

  await channel.removeMembers({ members: [userId] })
}

export async function toggleChannelMute(channel: Channel): Promise<boolean> {
  const status = channel.muteStatus()
  if (status.muted) {
    await channel.unmute()
    return false
  }
  await channel.mute()
  return true
}