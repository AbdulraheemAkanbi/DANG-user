'use client'

type FeedInfiniteScrollFooterProps = {
  isFetchingNextPage: boolean
  hasNextPage: boolean
}

export function FeedInfiniteScrollFooter({
  isFetchingNextPage,
  hasNextPage,
}: FeedInfiniteScrollFooterProps) {
  if (!hasNextPage && !isFetchingNextPage) return null

  return (
    <div className="flex justify-center py-4" aria-live="polite">
      {isFetchingNextPage ? (
        <span className="text-sm text-neutral-secondary">Loading more posts…</span>
      ) : null}
    </div>
  )
}