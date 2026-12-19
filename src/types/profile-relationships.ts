export type ProfileSpaceItem = {
  id: string
  slug: string
  name: string
  memberCount: string
  category: string
  coverTone: string
  coverImageUrl?: string
  kind?: 'space' | 'circle' | string
}