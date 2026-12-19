import type {
  CheckInReminder,
  MemberLanguage,
  MemberSettings,
  MemberSettingsPatch,
  ProfileCompleteness,
  ProfileCompletenessItem,
  ProfileVisibilitySetting,
  WhoCanMessage,
} from '@/types/member-settings'

function pickString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

function pickNumber(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
  }
  return null
}

function pickBoolean(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'boolean') return value
  }
  return undefined
}

const LANGUAGES: MemberLanguage[] = ['en', 'fr', 'yo', 'ig', 'ha', 'pcm']
const REMINDERS: CheckInReminder[] = ['DAILY', 'WEEKLY', 'OFF']
const VISIBILITY: ProfileVisibilitySetting[] = ['ALL_MEMBERS', 'FOLLOWERS']
const WHO_MESSAGE: WhoCanMessage[] = ['EVERYONE', 'PEOPLE_I_FOLLOW', 'NOBODY']

export const LANGUAGE_LABEL_TO_API: Record<string, MemberLanguage> = {
  'English (UK)': 'en',
  'English (US)': 'en',
  'Français': 'fr',
  'Yorùbá': 'yo',
  'Igbo': 'ig',
  'Hausa': 'ha',
  'Nigerian Pidgin': 'pcm',
  'Kiswahili': 'en',
}

export const LANGUAGE_API_TO_LABEL: Record<MemberLanguage, string> = {
  en: 'English (UK)',
  fr: 'Français',
  yo: 'Yorùbá',
  ig: 'Igbo',
  ha: 'Hausa',
  pcm: 'Nigerian Pidgin',
}

function asEnum<T extends string>(value: string, allowed: T[], fallback: T): T {
  const upper = value.toUpperCase()
  const lower = value.toLowerCase()
  const found = allowed.find(
    (a) => a === value || a === upper || a === lower,
  )
  return found ?? fallback
}

export function normalizeMemberSettings(raw: unknown): MemberSettings {
  const root =
    raw && typeof raw === 'object' && 'data' in (raw as object)
      ? (raw as { data: unknown }).data
      : raw
  const data =
    root && typeof root === 'object' ? (root as Record<string, unknown>) : {}

  return {
    language: asEnum(
      pickString(data.language, data.lang),
      LANGUAGES,
      'en',
    ),
    checkInReminder: asEnum(
      pickString(data.checkInReminder, data.checkIn),
      REMINDERS,
      'WEEKLY',
    ),
    profileVisibility: asEnum(
      pickString(data.profileVisibility, data.visibility),
      VISIBILITY,
      'ALL_MEMBERS',
    ),
    showOnlineStatus:
      pickBoolean(data.showOnlineStatus, data.showOnline) ?? true,
    readReceipts: pickBoolean(data.readReceipts) ?? true,
    whoCanMessage: asEnum(
      pickString(data.whoCanMessage, data.messaging),
      WHO_MESSAGE,
      'EVERYONE',
    ),
  }
}

export function settingsPatchFromPartial(
  patch: MemberSettingsPatch,
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (patch.language != null) out.language = patch.language
  if (patch.checkInReminder != null) out.checkInReminder = patch.checkInReminder
  if (patch.profileVisibility != null) {
    out.profileVisibility = patch.profileVisibility
  }
  if (patch.showOnlineStatus != null) out.showOnlineStatus = patch.showOnlineStatus
  if (patch.readReceipts != null) out.readReceipts = patch.readReceipts
  if (patch.whoCanMessage != null) out.whoCanMessage = patch.whoCanMessage
  return out
}

export function normalizeProfileCompleteness(raw: unknown): ProfileCompleteness {
  const root =
    raw && typeof raw === 'object' && 'data' in (raw as object)
      ? (raw as { data: unknown }).data
      : raw
  const data =
    root && typeof root === 'object' ? (root as Record<string, unknown>) : {}

  const percent =
    pickNumber(
      data.percent,
      data.percentage,
      data.score,
      data.completeness,
    ) ?? 0

  let items: ProfileCompletenessItem[] = []
  const listRaw =
    data.items
    ?? data.tasks
    ?? data.missing
    ?? data.checklist
    ?? data.fields
  if (Array.isArray(listRaw)) {
    items = listRaw
      .map((entry, index) => {
        if (typeof entry === 'string') {
          return {
            id: String(index),
            label: entry,
            done: false,
          }
        }
        if (!entry || typeof entry !== 'object') return null
        const row = entry as Record<string, unknown>
        const label = pickString(row.label, row.title, row.name, row.key)
        if (!label) return null
        const done =
          pickBoolean(row.done, row.complete, row.completed) ?? false
        return {
          id: pickString(row.id, row.key, label) || String(index),
          label,
          done,
        }
      })
      .filter((i): i is ProfileCompletenessItem => i !== null)
  }

  return {
    percent: Math.min(100, Math.max(0, Math.round(percent))),
    items,
  }
}