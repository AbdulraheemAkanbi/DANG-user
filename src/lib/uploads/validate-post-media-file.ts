const IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])

const VIDEO_TYPES = new Set(['video/mp4', 'video/quicktime', 'video/webm'])

const MAX_IMAGE_BYTES = 10 * 1024 * 1024
const MAX_VIDEO_BYTES = 100 * 1024 * 1024

export function validatePostMediaFile(file: File): string | null {
  const isImage = IMAGE_TYPES.has(file.type)
  const isVideo = VIDEO_TYPES.has(file.type)

  if (!isImage && !isVideo) {
    return 'Media must be a JPEG, PNG, WebP, GIF, or MP4/MOV/WebM video.'
  }

  if (file.size <= 0) {
    return 'Choose a media file.'
  }

  const max = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES
  if (file.size > max) {
    const mb = Math.round(max / (1024 * 1024))
    return `Each file must be ${mb}MB or smaller.`
  }

  return null
}