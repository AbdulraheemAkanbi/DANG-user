export type ChatChannelRef = {
  type: string
  id: string
}

/** URL-safe base64 without relying on Buffer 'base64url' (broken in browser polyfills). */
function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  bytes.forEach((b) => {
    binary += String.fromCharCode(b)
  })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToBytes(key: string): Uint8Array {
  const pad = key.length % 4 === 0 ? '' : '='.repeat(4 - (key.length % 4))
  const b64 = key.replace(/-/g, '+').replace(/_/g, '/') + pad
  const binary = atob(b64)
  return Uint8Array.from(binary, (c) => c.charCodeAt(0))
}

export function encodeChannelKey(ref: ChatChannelRef): string {
  const json = JSON.stringify(ref)
  return bytesToBase64Url(new TextEncoder().encode(json))
}

export function decodeChannelKey(key: string): ChatChannelRef | null {
  try {
    const json = new TextDecoder().decode(base64UrlToBytes(key))
    const parsed = JSON.parse(json) as ChatChannelRef
    if (!parsed?.type || !parsed?.id) return null
    return { type: String(parsed.type), id: String(parsed.id) }
  } catch {
    return null
  }
}

export function chatThreadPath(ref: ChatChannelRef): string {
  return `/chat/${encodeChannelKey(ref)}`
}

export function circleThreadPath(ref: ChatChannelRef): string {
  return `/circles/${encodeChannelKey(ref)}`
}

export function chatInfoPath(ref: ChatChannelRef): string {
  return `${chatThreadPath(ref)}/info`
}

export function chatMediaPath(ref: ChatChannelRef): string {
  return `${chatThreadPath(ref)}/media`
}

export function circleMediaPath(ref: ChatChannelRef): string {
  return `${circleThreadPath(ref)}/media`
}

export function chatCallPath(ref: ChatChannelRef, mode: 'audio' | 'video'): string {
  return `/chat/call/${encodeChannelKey(ref)}?mode=${mode}`
}