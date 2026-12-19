import type { ApiMood } from '@/types/journey'

export const HUB_MOODS = [
  { id: 'great', api: 'GREAT' as ApiMood, label: 'great', emoji: '😄' },
  { id: 'good', api: 'GOOD' as ApiMood, label: 'good', emoji: '🙂' },
  { id: 'okay', api: 'OKAY' as ApiMood, label: 'okay', emoji: '😐' },
  { id: 'low', api: 'LOW' as ApiMood, label: 'low', emoji: '😔' },
  { id: 'struggling', api: 'STRUGGLING' as ApiMood, label: 'struggling', emoji: '🤗' },
] as const

export type HubMoodId = (typeof HUB_MOODS)[number]['id']

export function hubMoodIdToApi(id: HubMoodId): ApiMood {
  return HUB_MOODS.find((m) => m.id === id)?.api ?? 'OKAY'
}

export function apiMoodToHub(mood: ApiMood | null | undefined) {
  if (!mood) return null
  const upper = mood.toUpperCase() as ApiMood
  return HUB_MOODS.find((m) => m.api === upper) ?? null
}