export const PROFILE_TABS_SELF = [
  'posts',
  'reposts',
  'media',
  'about',
] as const

export const PROFILE_TABS_OTHER = [
  'posts',
  'replies',
  'media',
  'reposts',
] as const

export type ProfileTabIdSelf = (typeof PROFILE_TABS_SELF)[number]
export type ProfileTabIdOther = (typeof PROFILE_TABS_OTHER)[number]
export type ProfileTabId = ProfileTabIdSelf | ProfileTabIdOther

const LABELS: Record<ProfileTabId, string> = {
  posts: 'Posts',
  replies: 'Replies',
  reposts: 'Reposts',
  media: 'Media',
  about: 'About',
}

export function profileTabsForViewer(isSelf: boolean) {
  return isSelf ? PROFILE_TABS_SELF : PROFILE_TABS_OTHER
}

export function profileTabLabel(id: ProfileTabId) {
  return LABELS[id]
}

export function isProfileTabIdForViewer(
  tab: string,
  isSelf: boolean,
): tab is ProfileTabId {
  const list = profileTabsForViewer(isSelf)
  return (list as readonly string[]).includes(tab)
}