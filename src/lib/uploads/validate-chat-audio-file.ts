const AUDIO_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
  'audio/webm',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/aac',
])

/** Voice notes / audio clips in chat (max 25MB). */
const MAX_AUDIO_BYTES = 25 * 1024 * 1024

export function validateChatAudioFile(file: File): string | null {
  const type = file.type.toLowerCase()
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  const extOk =
    ext === 'mp3'
    || ext === 'm4a'
    || ext === 'wav'
    || ext === 'webm'
    || ext === 'ogg'
    || ext === 'aac'

  if (!AUDIO_TYPES.has(type) && !extOk) {
    return 'Audio must be MP3, M4A, WAV, WebM, OGG, or AAC.'
  }

  if (file.size <= 0) {
    return 'Choose an audio file.'
  }

  if (file.size > MAX_AUDIO_BYTES) {
    return 'Audio must be 25MB or smaller.'
  }

  return null
}