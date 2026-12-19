import { INTENTIONS } from '@/lib/dummy-data'

export function intentionTextFromOptionId(intentionId: string): string {
  const option = INTENTIONS.find((i) => i.id === intentionId)
  if (!option) return intentionId.slice(0, 140)
  const line = `${option.title} — ${option.subtitle}`.trim()
  return line.slice(0, 140)
}

export function intentionOptionIdFromText(
  stored: string | null | undefined,
): string | null {
  if (!stored?.trim()) return null
  const lower = stored.toLowerCase()
  const match = INTENTIONS.find(
    (i) =>
      lower === i.title.toLowerCase()
      || lower.startsWith(`${i.title.toLowerCase()} —`)
      || lower.startsWith(`${i.title.toLowerCase()} -`),
  )
  return match?.id ?? null
}