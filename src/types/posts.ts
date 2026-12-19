export type PostContentType =
  | 'TEXT'
  | 'ARTICLE'
  | 'AUDIO'
  | 'VIDEO'
  | 'FAITH_CHRISTIAN'
  | 'FAITH_MUSLIM'

export type CreatePostBody = {
  body: string
  contentType?: PostContentType
  spaceId?: string
  parentId?: string
  mediaUploadIds?: string[]
  isAnonymous?: boolean
  isGated?: boolean
  minTier?: string
  scheduledFor?: string
}