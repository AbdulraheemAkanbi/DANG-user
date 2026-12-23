export type ApplyTesterBody = {
  dropId: string
  interests: string[]
  skinType: string
  deliveryAddress: string
  motivation?: string
}

export type SubmitTesterFeedbackBody = {
  wouldBuy: 'YES' | 'MAYBE' | 'NO'
  comments: string
  productName?: string
  rating?: number
}

export type NormalizedMemberDiscount = {
  active: boolean
  percent: number | null
  label: string
  description: string | null
}

export type NormalizedTesterQuote = {
  id: string
  author: string
  initials: string
  color: string
  rating: number
  quote: string
}

export type NormalizedTesterApplication = {
  id: string
  dropId: string
  dropSlug: string
  dropTitle: string
  status: string
  uiStatus: 'due' | 'sent' | 'review' | 'pending' | 'rejected' | 'selected'
  statusLabel: string
  meta: string
  writeHref?: string
  testedWeeks?: number
}

export type NormalizedPerksDrop = {
  id: string
  slug: string
  name: string
  price: number
  compareAt: number
  savePercent: number
  description: string
  subtitleMembers: string
  subtitleClosed: string
  category: string | null
  status: string | null
  imageUrl: string | null
  contents: { id: string; name: string; volume: string }[]
  productUrl: string | null
  publishAt: string | null
  earlyAccessStartsAt: string | null
  earlyAccessEndsAt: string | null
  isEarlyAccessOpen: boolean
  testerQuotes: NormalizedTesterQuote[]
  myApplication: NormalizedTesterApplication | null
  testedWeeks?: number
}

export type NormalizedPerksDropsPage = {
  items: NormalizedPerksDrop[]
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}