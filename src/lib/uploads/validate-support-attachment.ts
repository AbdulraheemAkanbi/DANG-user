const MAX_BYTES = 10 * 1024 * 1024
const ALLOWED = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'application/pdf',
])

export function validateSupportAttachmentFile(file: File): string | null {
  if (!ALLOWED.has(file.type)) {
    return 'Use PNG, JPG, or PDF (up to 10MB).'
  }
  if (file.size > MAX_BYTES) {
    return 'File must be 10MB or smaller.'
  }
  return null
}