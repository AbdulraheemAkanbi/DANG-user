export type LiveParticipantRole = 'host' | 'speaker' | 'listener'

export type LiveSessionMeta = {
  title: string
  subtitle: string
  hostName: string
  hostInitials?: string
  hostColor?: string
  presenterName?: string
  categoryLabel?: string
  scheduleLabel: string
}

export type LiveStageParticipant = {
  id: string
  name: string
  role: LiveParticipantRole
  initials: string
  color: string
  videoOn: boolean
  micMuted: boolean
  featured?: boolean
  handRaised?: boolean
  /** App user id when available in Daily userData or roster API */
  userId?: string
  screenSharing?: boolean
}

export type LiveChatMessage = {
  id: string
  authorName: string
  text: string
  sentAt: string
}

export function buildLiveSessionMeta(
  partial?: Partial<LiveSessionMeta>,
): LiveSessionMeta {
  const title = partial?.title?.trim() || 'Live session'
  return {
    title,
    subtitle: partial?.subtitle?.trim() || title,
    hostName: partial?.hostName?.trim() || 'Host',
    hostInitials: partial?.hostInitials,
    hostColor: partial?.hostColor,
    presenterName: partial?.presenterName,
    categoryLabel: partial?.categoryLabel,
    scheduleLabel: partial?.scheduleLabel?.trim() || '',
  }
}

export function resolveLocalLiveRole(
  roleParam: string | null,
  fromJoin?: LiveParticipantRole,
): LiveParticipantRole {
  if (
    roleParam === 'host'
    || roleParam === 'speaker'
    || roleParam === 'listener'
  ) {
    return roleParam
  }
  return fromJoin ?? 'listener'
}

export function canPublishLiveVideo(role: LiveParticipantRole): boolean {
  return role === 'host' || role === 'speaker'
}