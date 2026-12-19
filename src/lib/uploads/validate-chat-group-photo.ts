const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

const MAX_BYTES = 10 * 1024 * 1024

export function validateChatGroupPhotoFile(file: File): string | null {
  if (!IMAGE_TYPES.has(file.type)) {
    return 'Group photo must be a JPEG, PNG, or WebP image.'
  }
  if (file.size <= 0) {
    return 'Choose an image file.'
  }
  if (file.size > MAX_BYTES) {
    return 'Group photo must be 10MB or smaller.'
  }
  return null
}