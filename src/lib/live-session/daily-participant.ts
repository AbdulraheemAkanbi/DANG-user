import type { DailyParticipant } from '@daily-co/daily-js'

import type { LiveParticipantRole } from '@/lib/live-session/types'

export function canParticipantSendAudio(participant: DailyParticipant): boolean {
  const perms = participant.permissions as
    | { canSend?: boolean | string[] }
    | undefined

  if (perms?.canSend === true) return true
  if (Array.isArray(perms?.canSend)) {
    return perms.canSend.includes('audio')
  }
  if (participant.owner) return true
  return false
}

export function deriveParticipantRole(
  participant: DailyParticipant,
  localIsHost: boolean,
): LiveParticipantRole {
  if (participant.local && localIsHost) return 'host'
  if (participant.owner) return 'host'
  if (canParticipantSendAudio(participant)) return 'speaker'
  return 'listener'
}