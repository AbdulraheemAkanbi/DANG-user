import type { ChatMessage } from '@/lib/chat-data'

function bubbleSide(msg: ChatMessage): 'in' | 'out' | null {
  if (
    msg.kind === 'text-in'
    || msg.kind === 'link-card-in'
    || msg.kind === 'media-in'
    || msg.kind === 'voice-note-in'
  ) {
    return 'in'
  }
  if (
    msg.kind === 'text-out'
    || msg.kind === 'link-card-out'
    || msg.kind === 'media-out'
    || msg.kind === 'voice-note-out'
  ) {
    return 'out'
  }
  if (msg.kind === 'link-preview') return msg.outbound ? 'out' : 'in'
  return null
}

/** Tighter vertical gap when the same person sent the previous text bubble (personal DM). */
export function personalDmTightWithPrevious(
  prev: ChatMessage | undefined,
  current: ChatMessage,
): boolean {
  const side = bubbleSide(current)
  if (!side || !prev) return false
  return bubbleSide(prev) === side
}