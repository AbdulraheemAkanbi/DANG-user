'use client'

import { HOME_UPCOMING_MEETING } from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import {
  normalizeSpaceListPage,
  normalizeSpaceMeetingsPage,
} from '@/lib/spaces/normalize'
import type { SpaceMeeting } from '@/lib/spaces-data'
import { useQuery } from '@tanstack/react-query'

export type HomeUpcomingMeeting = {
  spaceId: string
  spaceName: string
  spaceImageUrl?: string
  meeting: SpaceMeeting
}

const MY_SPACES_PAGE_SIZE = 12

function meetingStartMs(meeting: SpaceMeeting): number {
  if (meeting.startsAt) {
    const ms = new Date(meeting.startsAt).getTime()
    if (Number.isFinite(ms)) return ms
  }
  return Number.POSITIVE_INFINITY
}

export function useHomeUpcomingMeetingQuery(enabled = true) {
  const request = useRequest()

  return useQuery({
    queryKey: [HOME_UPCOMING_MEETING],
    enabled,
    staleTime: 60_000,
    queryFn: async (): Promise<HomeUpcomingMeeting | null> => {
      const { data: listRaw } = await request.get<unknown>('/spaces', {
        params: { tab: 'mine', page: 1, pageSize: MY_SPACES_PAGE_SIZE },
      })
      const { spaces } = normalizeSpaceListPage(listRaw)
      if (!spaces.length) return null

      const candidates = await Promise.all(
        spaces.map(async (space) => {
          try {
            const { data: meetingsRaw } = await request.get<unknown>(
              `/spaces/${space.id}/meetings`,
              { params: { tab: 'upcoming' } },
            )
            const { meetings } = normalizeSpaceMeetingsPage(meetingsRaw)
            const meeting =
              meetings.find((m) => m.state === 'upcoming') ?? null
            if (!meeting) return null
            return {
              spaceId: space.id,
              spaceName: space.name,
              spaceImageUrl: space.imageUrl,
              meeting,
            } satisfies HomeUpcomingMeeting
          } catch {
            return null
          }
        }),
      )

      const hits: HomeUpcomingMeeting[] = []
      for (const c of candidates) {
        if (c) hits.push(c)
      }
      if (!hits.length) return null

      hits.sort(
        (a, b) => meetingStartMs(a.meeting) - meetingStartMs(b.meeting),
      )
      return hits[0] ?? null
    },
  })
}