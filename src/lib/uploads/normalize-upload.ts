import type {
  NormalizedUploadConfirm,
  NormalizedUploadStart,
} from '@/types/uploads'

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function unwrap(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object') return {}
  const root = raw as Record<string, unknown>
  if (root.data && typeof root.data === 'object') {
    return root.data as Record<string, unknown>
  }
  return root
}

function pickString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

export function normalizeUploadStart(raw: unknown): NormalizedUploadStart {
  const data = unwrap(raw)
  const upload = asRecord(data.upload)
  const id = pickString(data.id, data.uploadId, upload?.id)
  const uploadUrl = pickString(
    data.uploadUrl,
    data.presignedUrl,
    data.putUrl,
  )

  let headers: Record<string, string> = {}
  if (data.headers && typeof data.headers === 'object') {
    headers = Object.fromEntries(
      Object.entries(data.headers as Record<string, unknown>).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string',
      ),
    )
  }
  const contentType = pickString(
    data.contentType,
    upload?.contentType,
    headers['Content-Type'],
  )
  if (contentType && !headers['Content-Type']) {
    headers['Content-Type'] = contentType
  }

  if (!id || !uploadUrl) {
    throw new Error('Upload could not be started.')
  }

  return { id, uploadUrl, headers }
}

export function normalizeUploadConfirm(
  raw: unknown,
  fallbackUploadId?: string,
): NormalizedUploadConfirm {
  const data = unwrap(raw)
  const upload = asRecord(data.upload)
  const uploadId = pickString(
    data.id,
    data.uploadId,
    upload?.id,
    fallbackUploadId,
  )
  const fileUrl = pickString(
    data.url,
    data.fileUrl,
    data.publicUrl,
    data.cdnUrl,
    data.location,
    upload?.url,
    data.avatarUrl,
    data.coverImageUrl,
  )

  if (!uploadId) {
    throw new Error('Upload confirm did not return an upload id.')
  }

  return { uploadId, fileUrl: fileUrl || undefined }
}