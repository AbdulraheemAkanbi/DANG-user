/** Standard envelope from the Dang API (single base URL). */
export type ApiResponse<T, Meta = unknown> = {
  success?: boolean
  message?: string
  data: T
  meta?: Meta
}

export type CursorPagination = {
  hasNext: boolean
  hasPrevious?: boolean
}

export type PaginatedResult<TItem, TKey extends string = 'items'> = {
  pagination: CursorPagination
} & Record<TKey, TItem[]>