export type ChatTokenResponse = {
  token: string
  apiKey: string
  userId: string
  readReceipts: boolean
  showOnlineStatus: boolean
}

export type StartDmResponse = {
  channelId: string
  type: string
}

export type CreateGroupChatBody = {
  name: string
  description?: string
  photoUploadId?: string
  memberIds: string[]
}

export type CreateGroupChatResponse = StartDmResponse

export type ChatCallCredentials = {
  roomUrl: string
  token: string
  callId?: string
  roomName?: string
}

export type ChatCallLogItem = {
  id: string
  channelId: string
  channelType?: string
  direction?: 'incoming' | 'outgoing' | 'missed' | string
  kind?: 'audio' | 'video' | string
  startedAt?: string
  endedAt?: string
  durationSeconds?: number
  participantIds?: string[]
  starterId?: string
  otherUser?: {
    id?: string
    name?: string
    avatarUrl?: string | null
  }
}

export type ChatCallsPage = {
  items: ChatCallLogItem[]
  nextCursor: string | null
  hasNext: boolean
  hasPrevious: boolean
}

export type StarredChatItem = {
  channelId: string
  type?: string
  starredAt?: string
}