import type { AxiosInstance } from 'axios'

import {
  normalizeUploadConfirm,
  normalizeUploadStart,
} from '@/lib/uploads/normalize-upload'
import { validateProfileImageFile } from '@/lib/uploads/validate-image-file'
import { validateChatGroupPhotoFile } from '@/lib/uploads/validate-chat-group-photo'
import { validatePostMediaFile } from '@/lib/uploads/validate-post-media-file'
import { validateSupportAttachmentFile } from '@/lib/uploads/validate-support-attachment'
import type { ProfileUploadPurpose, UploadPurpose } from '@/types/uploads'

export type UploadMemberFileOptions = {
  signal?: AbortSignal
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('Upload aborted', 'AbortError')
  }
}

export async function uploadMemberFile(
  request: AxiosInstance,
  purpose: UploadPurpose,
  file: File,
  validate: (file: File) => string | null,
  options?: UploadMemberFileOptions,
): Promise<{ uploadId: string; fileUrl?: string }> {
  const signal = options?.signal
  throwIfAborted(signal)

  const validationError = validate(file)
  if (validationError) {
    throw new Error(validationError)
  }

  const { data: startRaw } = await request.post<unknown>(
    '/uploads',
    {
      purpose,
      contentType: file.type,
      sizeBytes: file.size,
    },
    { signal },
  )
  throwIfAborted(signal)
  const start = normalizeUploadStart(startRaw)

  let putResponse: Response
  try {
    putResponse = await fetch(start.uploadUrl, {
      method: 'PUT',
      headers: start.headers,
      body: file,
      signal,
    })
  } catch (error) {
    const message =
      error instanceof TypeError && error.message === 'Failed to fetch'
        ? 'Upload was blocked (browser security / network). If you use strict CSP, allow connect to your upload storage host, then retry.'
        : error instanceof Error
          ? error.message
          : 'Could not upload the file.'
    throw new Error(message)
  }

  if (!putResponse.ok) {
    throw new Error('Could not upload the file. Try again.')
  }

  throwIfAborted(signal)
  const { data: confirmRaw } = await request.post<unknown>(
    `/uploads/${encodeURIComponent(start.id)}/confirm`,
    undefined,
    { signal },
  )
  return normalizeUploadConfirm(confirmRaw, start.id)
}

export async function uploadProfileImage(
  request: AxiosInstance,
  purpose: ProfileUploadPurpose,
  file: File,
): Promise<{ uploadId: string; fileUrl?: string }> {
  return uploadMemberFile(request, purpose, file, (f) =>
    validateProfileImageFile(f, purpose),
  )
}

export async function uploadChatGroupPhoto(
  request: AxiosInstance,
  file: File,
  options?: UploadMemberFileOptions,
): Promise<{ uploadId: string; fileUrl?: string }> {
  return uploadMemberFile(
    request,
    'CHAT_GROUP_PHOTO',
    file,
    validateChatGroupPhotoFile,
    options,
  )
}

export async function uploadPostMedia(
  request: AxiosInstance,
  file: File,
  options?: UploadMemberFileOptions,
): Promise<{ uploadId: string; fileUrl?: string }> {
  return uploadMemberFile(
    request,
    'POST_MEDIA',
    file,
    validatePostMediaFile,
    options,
  )
}

export async function uploadSupportAttachment(
  request: AxiosInstance,
  file: File,
  options?: UploadMemberFileOptions,
): Promise<{ uploadId: string; fileUrl?: string }> {
  return uploadMemberFile(
    request,
    'SUPPORT_ATTACHMENT',
    file,
    validateSupportAttachmentFile,
    options,
  )
}