import type { Attachment, Channel } from 'stream-chat'

import { validateChatAudioFile } from '@/lib/uploads/validate-chat-audio-file'
import { validateChatDocumentFile } from '@/lib/uploads/validate-chat-document-file'
import { validatePostMediaFile } from '@/lib/uploads/validate-post-media-file'

function isImageMime(mime: string): boolean {
  return mime.startsWith('image/')
}

function isVideoMime(mime: string): boolean {
  return mime.startsWith('video/')
}

function isAudioMime(mime: string): boolean {
  return mime.startsWith('audio/')
}

function attachmentForUpload(
  file: File,
  url: string,
  mode: 'media' | 'document' | 'audio',
): Attachment {
  if (mode === 'audio' || isAudioMime(file.type)) {
    return {
      type: 'audio',
      asset_url: url,
      title: file.name,
      mime_type: file.type || 'audio/mpeg',
    } as unknown as Attachment
  }
  if (mode === 'document' || (!isImageMime(file.type) && !isVideoMime(file.type))) {
    return {
      type: 'file',
      asset_url: url,
      title: file.name,
    } as Attachment
  }
  if (isVideoMime(file.type)) {
    return {
      type: 'video',
      asset_url: url,
      title: file.name,
      mime_type: file.type,
    } as unknown as Attachment
  }
  return {
    type: 'image',
    image_url: url,
    fallback: file.name,
  } as Attachment
}

export type OutgoingAttachment = {
  file: File
  mode: 'media' | 'document' | 'audio'
}

async function uploadOne(
  channel: Channel,
  file: File,
  mode: 'media' | 'document' | 'audio',
): Promise<Attachment> {
  const validationError =
    mode === 'media'
      ? validatePostMediaFile(file)
      : mode === 'audio'
        ? validateChatAudioFile(file)
        : validateChatDocumentFile(file)
  if (validationError) {
    throw new Error(validationError)
  }

  const useImageEndpoint =
    mode === 'media' && isImageMime(file.type)
  const upload = useImageEndpoint
    ? await channel.uploadImage({ file })
    : await channel.uploadFile({ file })

  const url = upload.file
  if (!url) {
    throw new Error('Upload failed. Try again.')
  }

  return attachmentForUpload(file, url, mode)
}

export async function sendChannelAttachment(
  channel: Channel,
  file: File,
  mode: 'media' | 'document' | 'audio',
  caption?: string,
): Promise<void> {
  const attachment = await uploadOne(channel, file, mode)
  const text = caption?.trim()
  await channel.sendMessage({
    message: {
      ...(text ? { text } : {}),
      attachments: [attachment],
    },
  })
}

export async function sendChannelAttachments(
  channel: Channel,
  items: OutgoingAttachment[],
  caption?: string,
): Promise<void> {
  if (items.length === 0) return

  const attachments: Attachment[] = []
  for (const item of items) {
    attachments.push(await uploadOne(channel, item.file, item.mode))
  }

  const text = caption?.trim()
  try {
    await channel.sendMessage({
      message: {
        ...(text ? { text } : {}),
        attachments,
      },
    })
  } catch {
    for (let i = 0; i < attachments.length; i++) {
      await channel.sendMessage({
        message: {
          ...(i === 0 && text ? { text } : {}),
          attachments: [attachments[i]],
        },
      })
    }
  }
}