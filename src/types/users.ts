export type NormalizedConnectionUser = {
  id: string
  name: string
  handle: string
  handleSlug: string
  role: string
  location: string
  initials: string
  color: string
  avatarUrl?: string
  following?: boolean
  mutualCount?: number
}

export type UserConnectionsPage = {
  items: NormalizedConnectionUser[]
  nextCursor: string | null
  hasMore: boolean
}

export type UserSearchHit = {
  id: string
  handleSlug: string
}