'use client'

import * as React from 'react'
import Daily from '@daily-co/daily-js'
import type { DailyCall } from '@daily-co/daily-js'

import type { LiveJoinCredentials } from '@/lib/live-session/join-credentials'
import { getApiErrorMessage } from '@/lib/api-error'

const PREVIEW_MAX = 5

export type EventLobbyPeer = {
  id: string
  name: string
  initials: string
}

function initialsFromName(name: string): string {
  return (
    name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  )
}

function mapWaitingPeers(call: DailyCall): EventLobbyPeer[] {
  const waiting = call.waitingParticipants()
  const peers = Object.values(waiting).map((p) => ({
    id: p.id,
    name: p.name?.trim() || 'Guest',
    initials: initialsFromName(p.name || 'G'),
  }))

  const local = call.participants().local
  const access = call.accessState()
  const inLobby =
    access.access !== 'unknown'
    && typeof access.access === 'object'
    && access.access.level === 'lobby'

  if (local && inLobby) {
    const localId = local.session_id
    const localName = local.user_name?.trim() || 'You'
    if (!peers.some((p) => p.id === localId)) {
      peers.unshift({
        id: localId,
        name: localName,
        initials: initialsFromName(localName),
      })
    }
  }

  return peers
}

/**
 * Joins the Daily room in lobby mode for event waiting UI ("Also waiting").
 * Tear down before entering the main live stage (separate call in useLiveDailyRoom).
 */
export function useEventDailyLobby(
  enabled: boolean,
  fetchJoinCredentials: () => Promise<LiveJoinCredentials>,
  authorName: string,
) {
  const [peers, setPeers] = React.useState<EventLobbyPeer[]>([])
  const [overflowCount, setOverflowCount] = React.useState(0)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const callRef = React.useRef<DailyCall | null>(null)
  const fetchJoinCredentialsRef = React.useRef(fetchJoinCredentials)
  fetchJoinCredentialsRef.current = fetchJoinCredentials

  const syncPeers = React.useCallback((call: DailyCall) => {
    const all = mapWaitingPeers(call)
    setPeers(all.slice(0, PREVIEW_MAX))
    setOverflowCount(Math.max(0, all.length - PREVIEW_MAX))
  }, [])

  React.useEffect(() => {
    if (!enabled) return
    let cancelled = false

    async function start() {
      setLoading(true)
      setError(null)
      try {
        const creds = await fetchJoinCredentialsRef.current()
        if (cancelled) return

        const call = Daily.createCallObject({
          subscribeToTracksAutomatically: false,
          audioSource: false,
          videoSource: false,
        })
        callRef.current = call

        const refresh = () => syncPeers(call)
        call.on('waiting-participant-added', refresh)
        call.on('waiting-participant-updated', refresh)
        call.on('waiting-participant-removed', refresh)
        call.on('access-state-updated', refresh)
        call.on('joined-meeting', refresh)
        call.on('participant-joined', refresh)
        call.on('participant-left', refresh)

        await call.join({
          url: creds.roomUrl,
          token: creds.token || undefined,
          userName: authorName,
          startVideoOff: true,
          startAudioOff: true,
        })

        if (!cancelled) {
          refresh()
          setLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, 'Could not connect to the waiting room.'))
          setLoading(false)
        }
      }
    }

    void start()

    return () => {
      cancelled = true
      const call = callRef.current
      callRef.current = null
      if (call) {
        void call.leave()
        call.destroy()
      }
    }
  }, [authorName, enabled, syncPeers])

  const leaveLobbyBeforeLive = React.useCallback(async () => {
    const call = callRef.current
    if (!call) return
    try {
      const access = call.accessState()
      const needsFull =
        access.access !== 'unknown'
        && typeof access.access === 'object'
        && access.access.level !== 'full'
      if (needsFull) {
        await call.requestAccess({
          access: { level: 'full' },
          name: authorName,
        })
      }
    } catch {
      /* main live join will retry */
    } finally {
      void call.leave()
      call.destroy()
      callRef.current = null
    }
  }, [authorName])

  return {
    peers,
    overflowCount,
    loading,
    error,
    leaveLobbyBeforeLive,
  }
}