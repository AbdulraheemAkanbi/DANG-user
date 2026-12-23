'use client'

import {
  EVENT_DETAIL,
  EVENT_PRICE,
  EVENT_TICKET,
  EVENTS_CALENDAR,
  EVENTS_LIST,
  EVENTS_MINE,
} from '@/constant/api-constant'
import { useRequest } from '@/hooks/use-request'
import type { MyEventsFilter } from '@/lib/events-data'
import {
  normalizeEventCalendar,
  normalizeEventCalendarEntries,
  normalizeEventDetail,
  normalizeEventListPage,
  normalizeEventPrice,
  normalizeEventRsvpResult,
  normalizeEventTicket,
  normalizeMyEvents,
} from '@/lib/events/normalize'
import { handleApiError } from '@/lib/api-error'
import { normalizeLiveJoinCredentials } from '@/lib/live-session/join-credentials'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export type EventsListFilters = {
  category?: string
  when?: string
  q?: string
  price?: 'free' | 'paid'
  virtual?: boolean
  locationType?: string
  page?: number
  pageSize?: number
}

export const EVENTS_LIST_DEFAULT_PAGE_SIZE = 15

export function useEventsListQuery(filters: EventsListFilters = {}) {
  const request = useRequest()
  const page = filters.page ?? 1
  const pageSize = filters.pageSize ?? EVENTS_LIST_DEFAULT_PAGE_SIZE

  return useQuery({
    queryKey: [EVENTS_LIST, filters],
    queryFn: async () => {
      const params: Record<string, string | number> = {
        page,
        pageSize,
      }
      if (filters.category && filters.category !== 'All') {
        params.category = filters.category
      }
      if (filters.when) params.when = filters.when
      if (filters.q?.trim()) params.q = filters.q.trim()
      if (filters.price) params.price = filters.price
      if (filters.virtual === true) params.virtual = 'true'
      if (filters.virtual === false) params.virtual = 'false'
      if (filters.locationType) params.locationType = filters.locationType

      const { data } = await request.get<unknown>('/events', { params })
      return normalizeEventListPage(data)
    },
  })
}

export function useEventDetailQuery(eventId: string | null) {
  const request = useRequest()

  return useQuery({
    queryKey: [EVENT_DETAIL, eventId],
    enabled: Boolean(eventId),
    queryFn: async () => {
      const { data } = await request.get<unknown>(`/events/${eventId}`)
      const bundle = normalizeEventDetail(data)
      if (!bundle) throw new Error('Event not found')
      return bundle
    },
  })
}

export function useMyEventsQuery(
  tab: MyEventsFilter,
  options?: { enabled?: boolean },
) {
  const request = useRequest()
  const enabled = options?.enabled ?? true

  return useQuery({
    queryKey: [EVENTS_MINE, tab],
    enabled,
    queryFn: async () => {
      const { data } = await request.get<unknown>('/events/mine', {
        params: { tab },
      })
      return normalizeMyEvents(data)
    },
  })
}

export function useEventsCalendarQuery(month: string) {
  const request = useRequest()

  return useQuery({
    queryKey: [EVENTS_CALENDAR, month],
    queryFn: async () => {
      const { data } = await request.get<unknown>('/events/calendar', {
        params: { month },
      })
      return {
        markers: normalizeEventCalendar(data),
        entries: normalizeEventCalendarEntries(data),
      }
    },
  })
}

export function useEventPriceQuery(eventId: string | null, coupon?: string) {
  const request = useRequest()

  return useQuery({
    queryKey: [EVENT_PRICE, eventId, coupon ?? ''],
    enabled: Boolean(eventId),
    queryFn: async () => {
      const { data } = await request.get<unknown>(`/events/${eventId}/price`, {
        params: coupon?.trim() ? { coupon: coupon.trim() } : undefined,
      })
      return normalizeEventPrice(data)
    },
  })
}

export function useEventTicketQuery(ticketId: string | null) {
  const request = useRequest()

  return useQuery({
    queryKey: [EVENT_TICKET, ticketId],
    enabled: Boolean(ticketId),
    queryFn: async () => {
      const { data } = await request.get<unknown>(
        `/events/tickets/${ticketId}`,
      )
      const ticket = normalizeEventTicket(data)
      if (!ticket) throw new Error('Ticket not found')
      return ticket
    },
  })
}

async function invalidateEventQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  eventId?: string,
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [EVENTS_LIST] }),
    queryClient.invalidateQueries({ queryKey: [EVENTS_MINE] }),
    queryClient.invalidateQueries({ queryKey: [EVENTS_CALENDAR] }),
    eventId
      ? queryClient.invalidateQueries({ queryKey: [EVENT_DETAIL, eventId] })
      : Promise.resolve(),
  ])
}

export type RsvpPayload = {
  fullName: string
  email: string
  dietaryOption?: string
  provider?: 'PAYSTACK'
  savedCardId?: string
  saveCard?: boolean
}

export function useEventRsvpMutation(eventId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: RsvpPayload) => {
      const { data } = await request.post<unknown>(
        `/events/${eventId}/rsvp`,
        {
          provider: payload.provider ?? 'PAYSTACK',
          fullName: payload.fullName,
          email: payload.email,
          dietaryOption: payload.dietaryOption,
          savedCardId: payload.savedCardId,
          saveCard: payload.saveCard,
        },
      )
      const result = normalizeEventRsvpResult(data)
      if (!result) throw new Error('Invalid RSVP response')
      return result
    },
    onSuccess: async () => {
      await invalidateEventQueries(queryClient, eventId)
      await queryClient.invalidateQueries({ queryKey: [EVENT_DETAIL, eventId] })
    },
  })
}

export function useSaveEventMutation(eventId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.post(`/events/${eventId}/save`)
    },
    onSuccess: async () => {
      await invalidateEventQueries(queryClient, eventId)
      toast.success('Event saved')
    },
    onError: (error) => {
      handleApiError(error, { fallback: 'Could not save event.' })
    },
  })
}

export function useUnsaveEventMutation(eventId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.delete(`/events/${eventId}/save`)
    },
    onSuccess: async () => {
      await invalidateEventQueries(queryClient, eventId)
      toast.success('Removed from saved')
    },
    onError: (error) => {
      handleApiError(error, { fallback: 'Could not unsave event.' })
    },
  })
}

export function useJoinWaitlistMutation(eventId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.post(`/events/${eventId}/waitlist`)
    },
    onSuccess: async () => {
      await invalidateEventQueries(queryClient, eventId)
    },
  })
}

export function useLeaveWaitlistMutation(eventId: string) {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await request.delete(`/events/${eventId}/waitlist`)
    },
    onSuccess: async () => {
      await invalidateEventQueries(queryClient, eventId)
    },
  })
}

export function useCancelTicketMutation() {
  const request = useRequest()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      ticketId,
      reason,
    }: {
      ticketId: string
      reason: string
    }) => {
      await request.patch(`/events/tickets/${ticketId}/cancel`, { reason })
    },
    onSuccess: async () => {
      await invalidateEventQueries(queryClient)
    },
  })
}

export function useDownloadEventIcsMutation(eventId: string) {
  const request = useRequest()

  return useMutation({
    mutationFn: async () => {
      const response = await request.get<Blob>(`/events/${eventId}/calendar.ics`, {
        responseType: 'blob',
      })
      return response.data
    },
  })
}

export function useRecordEventReplayMutation(eventId: string) {
  const request = useRequest()

  return useMutation({
    mutationFn: async () => {
      await request.post(`/events/${eventId}/recording/view`)
    },
  })
}

export function useEventJoinTokenMutation(eventId: string) {
  const request = useRequest()

  return useMutation({
    mutationFn: async () => {
      const { data } = await request.post<unknown>(
        `/events/${eventId}/join-token`,
      )
      const creds = normalizeLiveJoinCredentials(data)
      if (!creds) throw new Error("Couldn't join the livestream.")
      return creds
    },
  })
}

export function useEndEventLiveRoomMutation(eventId: string) {
  const request = useRequest()

  return useMutation({
    mutationFn: async () => {
      await request.post(`/events/${eventId}/live-room/end`)
    },
  })
}
