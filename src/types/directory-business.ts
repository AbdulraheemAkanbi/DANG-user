export type DirectoryBusinessVerification =
  | 'none'
  | 'pending'
  | 'verified'
  | 'rejected'
  | 'changes_requested'

export type DirectoryBusiness = {
  id: string
  name: string
  tagline: string
  description: string
  ownerRole: string
  industry: string
  city: string
  country: string
  locationLabel: string
  websiteUrl: string
  instagram: string
  whatsapp: string
  email: string
  phone: string
  logoUrl: string
  showOnProfile: boolean
  archived: boolean
  archivedAtLabel: string
  verification: DirectoryBusinessVerification
  serviceTags: string[]
  ownerId: string
  ownerName: string
  qrCodeUrl: string
}

export type DirectoryBusinessesPage = {
  items: DirectoryBusiness[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export type DirectoryBusinessInsights = {
  cardViews: number
  saves: number
  qrScans: number
  periodLabel: string
}

export type DirectoryBusinessUpsertInput = {
  name: string
  tagline?: string
  description?: string
  ownerRole?: string
  industry?: string
  city?: string
  country?: string
  websiteUrl?: string
  instagram?: string
  whatsapp?: string
  email?: string
  phone?: string
  logoUploadId?: string
  showOnProfile?: boolean
  removeLogo?: boolean
}

export type DirectoryCrossedPath = {
  id: string
  name: string
  meta: string
  href: string
  imageUrl?: string
}