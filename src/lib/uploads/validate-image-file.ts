import type { ProfileUploadPurpose } from '@/types/uploads'

const IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
])

const LIMITS: Record<
  ProfileUploadPurpose,
  { maxBytes: number; label: string }
> = {
  AVATAR: {
    maxBytes: 5 * 1024 * 1024,
    label: 'Profile photo',
  },
  PROFILE_COVER: {
    maxBytes: 10 * 1024 * 1024,
    label: 'Cover photo',
  },
}

export function validateProfileImageFile(
  file: File,
  purpose: ProfileUploadPurpose,
): string | null {
  const { maxBytes, label } = LIMITS[purpose]

  if (!IMAGE_TYPES.has(file.type)) {
    return `${label} must be a JPEG, PNG, or WebP image.`
  }

  if (file.size <= 0) {
    return 'Choose an image file.'
  }

  if (file.size > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024))
    return `${label} must be ${mb}MB or smaller.`
  }

  return null
}