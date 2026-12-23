export function eventLivePath(
  eventId: string,
  query?: { phase?: 'waiting' | 'live'; drawer?: 'chat' | 'participants' | 'closed' },
): string {
  const base = `/events/${encodeURIComponent(eventId)}/live`
  const params = new URLSearchParams()
  if (query?.phase) params.set('phase', query.phase)
  if (query?.drawer && query.drawer !== 'closed') params.set('drawer', query.drawer)
  const q = params.toString()
  return q ? `${base}?${q}` : base
}

export function spaceLivePath(
  spaceId: string,
  meetingEventId: string,
  query?: { phase?: 'waiting' | 'live'; drawer?: 'chat' | 'participants' | 'closed' },
): string {
  const base = `/spaces/${encodeURIComponent(spaceId)}/live/${encodeURIComponent(meetingEventId)}`
  const params = new URLSearchParams()
  if (query?.phase) params.set('phase', query.phase)
  if (query?.drawer && query.drawer !== 'closed') params.set('drawer', query.drawer)
  const q = params.toString()
  return q ? `${base}?${q}` : base
}