import type { AxiosInstance } from 'axios'

import { normalizeEventDetail } from '@/lib/events/normalize'
import { normalizePostThreadPage } from '@/lib/posts/thread-normalize'
import { normalizeSpaceDetail } from '@/lib/spaces/normalize'

export type DangLinkKind = 'post' | 'event' | 'space'

export type ParsedDangLink = {
  kind: DangLinkKind
  id: string
  spaceId?: string
  path: string
  originalUrl: string
}

export type DangLinkPreview = {
  kind: DangLinkKind
  title: string
  path: string
  imageUrl?: string
  imageTone: string
}

const DEFAULT_TONE = 'from-violet-400 to-purple-600'

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function appOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin
  }
  return process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') || 'https://dang.app'
}

function pathnameFromUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('/')) {
    const q = trimmed.indexOf('?')
    return q >= 0 ? trimmed.slice(0, q) : trimmed
  }
  try {
    const url = new URL(trimmed, appOrigin())
    return url.pathname.replace(/\/$/, '') || '/'
  } catch {
    return null
  }
}

export function parseDangPath(pathname: string): Omit<ParsedDangLink, 'originalUrl'> | null {
  const path = pathname.replace(/\/$/, '') || '/'

  let m = path.match(/^\/posts\/([^/]+)$/)
  if (m) {
    return { kind: 'post', id: m[1], path: `/posts/${m[1]}` }
  }

  m = path.match(/^\/spaces\/([^/]+)\/posts\/([^/]+)$/)
  if (m) {
    return {
      kind: 'post',
      id: m[2],
      spaceId: m[1],
      path: `/spaces/${m[1]}/posts/${m[2]}`,
    }
  }

  m = path.match(/^\/events\/([^/]+)$/)
  if (m) {
    return { kind: 'event', id: m[1], path: `/events/${m[1]}` }
  }

  m = path.match(/^\/spaces\/([^/]+)$/)
  if (m) {
    return { kind: 'space', id: m[1], path: `/spaces/${m[1]}` }
  }

  return null
}

/** Message is a single Dang deep link (optional query/hash on the URL). */
export function extractSingleDangLink(text: string): ParsedDangLink | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  const parts = trimmed.split(/\s+/).filter(Boolean)
  if (parts.length !== 1) return null
  const token = parts[0]
  const path = pathnameFromUrl(token)
  if (!path) return null
  const parsed = parseDangPath(path)
  if (!parsed) return null
  return { ...parsed, originalUrl: token }
}

export function normalizeDangLinkPreview(raw: unknown): DangLinkPreview | null {
  const row = asRecord(raw)
  if (!row) return null
  const kind = row.kind
  if (kind !== 'post' && kind !== 'event' && kind !== 'space') return null
  const title = typeof row.title === 'string' ? row.title.trim() : ''
  const path = typeof row.path === 'string' ? row.path.trim() : ''
  if (!title || !path) return null
  const imageUrl =
    typeof row.imageUrl === 'string' && row.imageUrl.trim()
      ? row.imageUrl.trim()
      : undefined
  const imageTone =
    typeof row.imageTone === 'string' && row.imageTone.trim()
      ? row.imageTone.trim()
      : DEFAULT_TONE
  return { kind, title, path, imageUrl, imageTone }
}

export function readMessageLinkPreview(msg: unknown): DangLinkPreview | null {
  const row = asRecord(msg)
  if (!row) return null
  const direct = row.dang_link_preview ?? row.dang_preview
  const fromCustom = asRecord(row.custom)?.dang_link_preview
  const raw = direct ?? fromCustom
  if (typeof raw === 'string') {
    try {
      return normalizeDangLinkPreview(JSON.parse(raw))
    } catch {
      return null
    }
  }
  return normalizeDangLinkPreview(raw)
}

export async function fetchDangLinkPreview(
  client: AxiosInstance,
  link: ParsedDangLink,
): Promise<DangLinkPreview | null> {
  try {
    if (link.kind === 'post') {
      const { data } = await client.get(`/posts/${link.id}/thread`, {
        params: { limit: 1, sort: 'recent' },
      })
      const page = normalizePostThreadPage(data, link.id)
      const post = page.post
      if (!post) return null
      const title =
        post.title?.trim()
        || post.body.trim().slice(0, 140)
        || 'Post on Dang'
      const imageUrl = post.coverImageUrl || post.mediaUrl
      return {
        kind: 'post',
        title,
        path: link.path,
        imageUrl,
        imageTone: DEFAULT_TONE,
      }
    }

    if (link.kind === 'event') {
      const { data } = await client.get(`/events/${link.id}`)
      const bundle = normalizeEventDetail(data)
      const event = bundle?.event
      if (!event) return null
      return {
        kind: 'event',
        title: event.title?.trim() || 'Event on Dang',
        path: link.path,
        imageUrl: event.imageUrl,
        imageTone: DEFAULT_TONE,
      }
    }

    const { data } = await client.get(`/spaces/${link.id}`)
    const space = normalizeSpaceDetail(data)
    if (!space) return null
    return {
      kind: 'space',
      title: space.name?.trim() || 'Space on Dang',
      path: link.path,
      imageUrl: space.imageUrl,
      imageTone: space.coverTone || DEFAULT_TONE,
    }
  } catch {
    return null
  }
}

export function previewToPathDisplay(path: string): string {
  if (path.startsWith('http')) return path
  const origin = appOrigin()
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`
}