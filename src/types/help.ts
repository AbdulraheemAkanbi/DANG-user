export type SupportRequestStatus =
  | 'resolved'
  | 'in_progress'
  | 'not_resolved'
  | 'requires_action'

export type HelpArticle = {
  id: string
  question: string
  answer: string
  categoryId?: string
}

export type HelpCategorySummary = {
  id: string
  name: string
  description: string
  icon: string
  color: string
  questionCount: number
}

export type HelpCategoryDetail = HelpCategorySummary & {
  articles: HelpArticle[]
}

export type HelpSearchResult = {
  articles: HelpArticle[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export type SupportTicketSummary = {
  id: string
  ticketId: string
  subject: string
  body: string
  category: string
  categoryId: string | null
  status: SupportRequestStatus
  submittedAt: string
  submittedTime: string
  lastUpdated: string
  relativeTime: string
}

export type SupportAttachment = {
  id: string
  name: string
  size: string
  contentType?: string
}

export type SupportMessage = {
  id: string
  from: 'user' | 'support'
  text: string
  time: string
  dateLabel?: string
  attachments?: SupportAttachment[]
}

export type SupportTicketDetail = SupportTicketSummary & {
  messages: SupportMessage[]
  attachments: SupportAttachment[]
}

export type SupportTicketCounts = {
  total: number
  open: number
  inProgress: number
  resolved: number
}

export type SupportReplyTime = {
  label: string
  minutes: number | null
}

export type SupportTicketsPage = {
  items: SupportTicketSummary[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}