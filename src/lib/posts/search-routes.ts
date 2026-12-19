export type PostsSearchSort = 'top' | 'latest'

/** @deprecated Legacy tabs from old /posts/search UI — ignored on /community. */
export type PostsSearchTab = 'all' | 'images' | 'videos' | 'people'

export type PostsSearchPathParams = {
  q?: string
  hashtag?: string
  sort?: PostsSearchSort
  spaceId?: string
  /** Ignored on /community; stripped when redirecting from /posts/search */
  tab?: PostsSearchTab
}

export function postsSearchPath(params: PostsSearchPathParams = {}): string {
  const sp = new URLSearchParams()
  const q = params.q?.trim()
  const hashtag = params.hashtag?.trim().replace(/^#/, '')
  const spaceId = params.spaceId?.trim()
  if (q) sp.set('q', q)
  if (hashtag) sp.set('hashtag', hashtag)
  if (params.sort) sp.set('sort', params.sort)
  if (spaceId) sp.set('spaceId', spaceId)
  const qs = sp.toString()
  return qs ? `/community?${qs}` : '/community'
}

/** Trending hashtags → post search on /community */
export function postsSearchHashtagPath(
  tag: string,
  sort: PostsSearchSort = 'latest',
  spaceId?: string,
): string {
  return postsSearchPath({ hashtag: tag, sort, spaceId })
}

export function parsePostsSearchSort(raw: string | null): PostsSearchSort {
  if (raw === 'top' || raw === 'latest') return raw
  return 'top'
}

export function parsePostsSearchSpaceId(raw: string | null): string {
  return raw?.trim() ?? ''
}

/** @deprecated */
export function parsePostsSearchTab(raw: string | null): PostsSearchTab {
  if (raw === 'images' || raw === 'videos' || raw === 'people') return raw
  return 'all'
}

export function postHrefForSearchResult(
  postId: string,
  searchSpaceId: string | undefined,
  returnPath?: string,
): string {
  const scope = searchSpaceId?.trim()
  if (scope) {
    const base = `/spaces/${encodeURIComponent(scope)}/posts/${encodeURIComponent(postId)}`
    if (returnPath?.startsWith('/community')) {
      return `${base}?from=${encodeURIComponent(returnPath)}`
    }
    return base
  }
  const base = `/posts/${encodeURIComponent(postId)}`
  if (returnPath?.startsWith('/community')) {
    return `${base}?from=${encodeURIComponent(returnPath)}`
  }
  return base
}