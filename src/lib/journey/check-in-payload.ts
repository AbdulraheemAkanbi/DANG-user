import type { StreakCheckInPayload } from '@/types/journey'

/** Build a check-in body that matches `CheckInDto` (only defined fields). */
export function buildStreakCheckInPayload(
  input: StreakCheckInPayload,
): StreakCheckInPayload | null {
  const body: StreakCheckInPayload = {}

  if (input.mood) {
    body.mood = input.mood
  }

  const intention = input.intention?.trim()
  if (intention) {
    body.intention = intention.slice(0, 140)
  }

  const moodNote = input.moodNote?.trim()
  if (moodNote) {
    body.moodNote = moodNote.slice(0, 280)
  }

  if (!body.mood && !body.intention && !body.moodNote) {
    return null
  }

  return body
}