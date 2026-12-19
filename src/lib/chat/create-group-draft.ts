export type CreateGroupDraft = {
  name: string
  description: string
  photoUploadId?: string
  photoPreviewUrl?: string
  memberIds?: string[]
  memberLabels?: Record<string, string>
}

const KEY = 'dang-create-group-draft'

export function readCreateGroupDraft(): CreateGroupDraft | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CreateGroupDraft
    if (!parsed.name?.trim()) return null
    return parsed
  } catch {
    return null
  }
}

export function writeCreateGroupDraft(draft: CreateGroupDraft) {
  sessionStorage.setItem(KEY, JSON.stringify(draft))
}

export function clearCreateGroupDraft() {
  sessionStorage.removeItem(KEY)
}