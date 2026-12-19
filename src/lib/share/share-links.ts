export type SharePayload = {
  url: string
  title: string
  text?: string
}

function encodedUrl(url: string): string {
  return encodeURIComponent(url)
}

export function buildShareMessage(payload: SharePayload): string {
  const parts = [payload.title]
  if (payload.text?.trim()) parts.push(payload.text.trim())
  parts.push(payload.url)
  return parts.join('\n\n')
}

export function buildFacebookShareUrl(url: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl(url)}`
}

export function buildXShareUrl(payload: SharePayload): string {
  const params = new URLSearchParams({
    url: payload.url,
    text: payload.title,
  })
  return `https://twitter.com/intent/tweet?${params.toString()}`
}

export function buildWhatsAppShareUrl(payload: SharePayload): string {
  return `https://wa.me/?text=${encodedUrl(buildShareMessage(payload))}`
}

export function buildTelegramShareUrl(payload: SharePayload): string {
  const params = new URLSearchParams({
    url: payload.url,
    text: payload.title,
  })
  return `https://t.me/share/url?${params.toString()}`
}

export function buildLinkedInShareUrl(url: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl(url)}`
}

export function buildEmailShareUrl(payload: SharePayload): string {
  const subject = encodeURIComponent(payload.title)
  const body = encodeURIComponent(buildShareMessage(payload))
  return `mailto:?subject=${subject}&body=${body}`
}

/** Instagram has no web share URL; opens profile/app landing. */
export function buildInstagramShareUrl(): string {
  return 'https://www.instagram.com/'
}

export function absoluteShareUrl(pathOrUrl: string): string {
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl
  }
  if (typeof window === 'undefined') return pathOrUrl
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return `${window.location.origin}${path}`
}

export function openShareUrl(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer')
}

export async function copyShareText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text)
}

export async function nativeShare(payload: SharePayload): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share) return false
  await navigator.share({
    title: payload.title,
    text: payload.text ?? payload.title,
    url: payload.url,
  })
  return true
}