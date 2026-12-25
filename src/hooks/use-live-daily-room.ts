'use client'

import * as React from 'react'
import Daily from '@daily-co/daily-js'
import type { DailyCall, DailyParticipant } from '@daily-co/daily-js'

import type { LiveJoinCredentials } from '@/lib/live-session/join-credentials'
import {
  canParticipantSendAudio,
  deriveParticipantRole,
} from '@/lib/live-session/daily-participant'
import {
  formatLiveSentAt,
  parseLiveAppMessage,
  type LiveFloatingReaction,
} from '@/lib/live-session/app-message'
import type {
  LiveChatMessage,
  LiveStageParticipant,
} from '@/lib/live-session/types'
import { getApiErrorMessage } from '@/lib/api-error'

const TILE_COLORS = [
  '#817CE6',
  '#3EAA88',
  '#EB7B5E',
  '#6366F1',
  '#10B981',
  '#EC4899',
]

function colorFromSessionId(sessionId: string): string {
  let n = 0
  for (let i = 0; i < sessionId.length; i++) {
    n = (n + sessionId.charCodeAt(i)) % TILE_COLORS.length
  }
  return TILE_COLORS[n] ?? '#817CE6'
}

function initialsFromName(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?'
}

function pickUserDataUserId(userData: unknown): string | undefined {
  if (!userData || typeof userData !== 'object') return undefined
  const row = userData as Record<string, unknown>
  const id =
    typeof row.userId === 'string'
      ? row.userId
      : typeof row.user_id === 'string'
        ? row.user_id
        : typeof row.id === 'string'
          ? row.id
          : ''
  return id.trim() || undefined
}

function mapDailyParticipant(
  p: DailyParticipant,
  localSessionId: string | null,
  localIsHost: boolean,
): LiveStageParticipant & { isYou?: boolean; sessionId: string; videoTrack: MediaStreamTrack | null } {
  const camTrack =
    p.tracks?.video?.state === 'playable'
      ? (p.tracks.video.persistentTrack ?? p.tracks.video.track ?? null)
      : null
  const screenTrack =
    p.tracks?.screenVideo?.state === 'playable'
      ? (p.tracks.screenVideo.persistentTrack
        ?? p.tracks.screenVideo.track
        ?? null)
      : null
  const screenSharing = Boolean(screenTrack)
  const videoTrack = screenTrack ?? camTrack
  const videoOn = Boolean(camTrack || screenTrack)
  const audioPlayable =
    p.tracks?.audio?.state === 'playable' && p.audio !== false
  const micMuted = !audioPlayable
  const name = p.user_name?.trim() || (p.local ? 'You' : 'Guest')
  const userData = p.userData
  const handRaised = Boolean(
    userData
    && typeof userData === 'object'
    && (userData as { handRaised?: boolean }).handRaised,
  )

  return {
    sessionId: p.session_id,
    id: p.session_id,
    name,
    role: deriveParticipantRole(p, localIsHost),
    initials: initialsFromName(name),
    color: colorFromSessionId(p.session_id),
    videoOn,
    micMuted,
    handRaised,
    userId: pickUserDataUserId(userData),
    screenSharing,
    isYou: p.session_id === localSessionId || p.local,
    videoTrack,
  }
}

function pickFeatured(
  tiles: ReturnType<typeof mapDailyParticipant>[],
): { featured: LiveStageParticipant; grid: LiveStageParticipant[] } {
  const withScreen = tiles.find((t) => t.screenSharing)
  const withVideo = tiles.find((t) => !t.isYou && t.videoOn)
  const featuredRaw =
    withScreen ?? withVideo ?? tiles.find((t) => !t.isYou) ?? tiles[0]
  if (!featuredRaw) {
    const fallback: LiveStageParticipant = {
      id: 'empty',
      name: 'Waiting for participants',
      role: 'listener',
      initials: '…',
      color: '#817CE6',
      videoOn: false,
      micMuted: true,
    }
    return { featured: fallback, grid: [] }
  }
  const {
    videoTrack: _videoTrack,
    sessionId: _sessionId,
    ...featured
  } = featuredRaw
  void _videoTrack
  void _sessionId
  const grid = tiles
    .filter((t) => t.sessionId !== featuredRaw.sessionId)
    .map((t) => {
      const { videoTrack, sessionId, ...rest } = t
      void videoTrack
      void sessionId
      return rest
    })
  return { featured, grid }
}

export type LiveRoomKind = 'event' | 'space'

export type LiveDailyRoomState = {
  loading: boolean
  error: string | null
  roomEnded: boolean
  isHost: boolean
  canSpeak: boolean
  canUseVideo: boolean
  featured: LiveStageParticipant
  gridTiles: LiveStageParticipant[]
  roster: (LiveStageParticipant & { isYou?: boolean })[]
  videoTracks: Map<string, MediaStreamTrack | null>
  messages: LiveChatMessage[]
  floatingReactions: LiveFloatingReaction[]
  participantCount: number
  muted: boolean
  videoOff: boolean
  handRaised: boolean
  screenSharing: boolean
  mutedByHostNotice: string | null
  setMuted: (v: boolean) => void
  setVideoOff: (v: boolean) => void
  setHandRaised: (v: boolean) => void
  toggleScreenShare: () => void
  muteRemoteParticipant: (sessionId: string) => Promise<void>
  sendChat: (text: string) => void
  sendReaction: (emoji: string) => void
  leaveDaily: () => Promise<void>
  canScreenShare: boolean
}

export function useLiveDailyRoom(options: {
  enabled: boolean
  authorName: string
  roomKind: LiveRoomKind
  fetchJoinCredentials: () => Promise<LiveJoinCredentials>
  localUserId?: string
  onHandRaisedChange?: (raised: boolean) => Promise<void>
}): LiveDailyRoomState {
  const {
    enabled,
    authorName,
    roomKind,
    fetchJoinCredentials,
    localUserId,
    onHandRaisedChange,
  } = options

  const callRef = React.useRef<DailyCall | null>(null)
  const leavingRef = React.useRef(false)
  const localIsHostRef = React.useRef(false)
  const fetchJoinCredentialsRef = React.useRef(fetchJoinCredentials)
  fetchJoinCredentialsRef.current = fetchJoinCredentials

  const [loading, setLoading] = React.useState(enabled)
  const [error, setError] = React.useState<string | null>(null)
  const [roomEnded, setRoomEnded] = React.useState(false)
  const [isHost, setIsHost] = React.useState(false)
  const [canSpeak, setCanSpeak] = React.useState(false)
  const [tiles, setTiles] = React.useState<
    ReturnType<typeof mapDailyParticipant>[]
  >([])
  const [messages, setMessages] = React.useState<LiveChatMessage[]>([])
  const [floatingReactions, setFloatingReactions] = React.useState<
    LiveFloatingReaction[]
  >([])
  const [muted, setMutedState] = React.useState(true)
  const [videoOff, setVideoOffState] = React.useState(true)
  const [handRaised, setHandRaisedState] = React.useState(false)
  const [screenSharing, setScreenSharing] = React.useState(false)
  const [mutedByHostNotice, setMutedByHostNotice] = React.useState<string | null>(
    null,
  )

  const joinFallback =
    roomKind === 'space'
      ? "Couldn't join this live room."
      : "Couldn't join the livestream."

  const sync = React.useCallback((call: DailyCall) => {
    const local = call.participants().local
    const localId = local?.session_id ?? null
    const host = localIsHostRef.current
    const all = Object.values(call.participants())
    setTiles(all.map((p) => mapDailyParticipant(p, localId, host)))
    if (local) {
      setCanSpeak(canParticipantSendAudio(local))
      setMutedState(!local.audio)
      setVideoOffState(!local.video)
    }
  }, [])

  React.useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return
    }

    let cancelled = false
    leavingRef.current = false

    async function start() {
      try {
        setLoading(true)
        setError(null)
        setRoomEnded(false)
        const creds = await fetchJoinCredentialsRef.current()
        if (cancelled) return

        localIsHostRef.current = creds.isHost
        setIsHost(creds.isHost)

        const call = Daily.createCallObject({
          subscribeToTracksAutomatically: true,
          audioSource: true,
          videoSource: true,
        })
        callRef.current = call

        call.on('joined-meeting', () => {
          sync(call)
          setLoading(false)
        })
        call.on('participant-joined', () => sync(call))
        call.on('participant-updated', () => sync(call))
        call.on('participant-left', () => sync(call))
        call.on('local-screen-share-started', () => {
          setScreenSharing(true)
          sync(call)
        })
        call.on('local-screen-share-stopped', () => {
          setScreenSharing(false)
          sync(call)
        })
        call.on('left-meeting', () => {
          if (!leavingRef.current) {
            setRoomEnded(true)
          }
        })
        call.on('error', (ev) => {
          const msg =
            ev?.errorMsg
            || (ev as { error?: { msg?: string } })?.error?.msg
            || 'Connection error'
          setError(msg)
        })
        call.on('app-message', (ev) => {
          const parsed = parseLiveAppMessage(ev?.data)
          if (parsed.chat) {
            setMessages((m) => {
              if (m.some((x) => x.id === parsed.chat!.id)) return m
              return [...m, parsed.chat!]
            })
          }
          if (parsed.reaction) {
            setFloatingReactions((r) => [...r, parsed.reaction!])
            window.setTimeout(() => {
              setFloatingReactions((r) =>
                r.filter((x) => x.id !== parsed.reaction!.id),
              )
            }, 2600)
          }
          if (parsed.mute?.muted) {
            const localId = call.participants().local?.session_id
            if (localId && parsed.mute.targetSessionId === localId) {
              void call.setLocalAudio(false)
              sync(call)
              setMutedByHostNotice('The host muted your microphone.')
              window.setTimeout(() => setMutedByHostNotice(null), 5000)
            }
          }
        })

        await call.join({
          url: creds.roomUrl,
          token: creds.token || undefined,
          startVideoOff: true,
          startAudioOff: !creds.isHost,
        })
        const identityUserId = creds.userId || localUserId
        if (identityUserId) {
          await call.setUserData({
            userId: identityUserId,
            handRaised: false,
          })
        }
        sync(call)
        if (!cancelled) setLoading(false)
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, joinFallback))
          setLoading(false)
        }
      }
    }

    void start()

    return () => {
      cancelled = true
      leavingRef.current = true
      const call = callRef.current
      callRef.current = null
      if (call) {
        void call.leave()
        call.destroy()
      }
    }
  }, [enabled, joinFallback, localUserId, sync])

  const localTile = tiles.find((t) => t.isYou)
  const canUseVideoNow =
    canSpeak
    && (isHost
      || localTile?.role === 'speaker'
      || localTile?.role === 'host')

  const canScreenShare =
    canSpeak
    && (isHost
      || localTile?.role === 'speaker'
      || localTile?.role === 'host')

  const setMuted = React.useCallback(
    async (next: boolean) => {
      if (!next && !canSpeak) return
      const c = callRef.current
      if (!c) return
      if (!next) {
        try {
          await navigator.mediaDevices.getUserMedia({ audio: true })
        } catch {
          setError(
            'Microphone access is blocked. Allow mic in your browser settings and try again.',
          )
          return
        }
      }
      await c.setLocalAudio(!next)
      setMutedState(next)
      sync(c)
    },
    [canSpeak, sync],
  )

  const setVideoOff = React.useCallback(
    async (next: boolean) => {
      if (!next && !canUseVideoNow) return
      const c = callRef.current
      if (c) await c.setLocalVideo(!next)
      setVideoOffState(next)
      if (callRef.current) sync(callRef.current)
    },
    [canUseVideoNow, sync],
  )

  const setHandRaised = React.useCallback(
    async (next: boolean) => {
      const c = callRef.current
      if (c) {
        const prev = c.participants().local?.userData
        const base =
          prev && typeof prev === 'object'
            ? (prev as Record<string, unknown>)
            : {}
        await c.setUserData({ ...base, handRaised: next })
      }
      setHandRaisedState(next)
      if (onHandRaisedChange) {
        try {
          await onHandRaisedChange(next)
        } catch {
          // Daily userData still reflects local intent
        }
      }
      if (callRef.current) sync(callRef.current)
    },
    [onHandRaisedChange, sync],
  )

  const toggleScreenShare = React.useCallback(() => {
    const c = callRef.current
    if (!c || !canScreenShare) return
    if (screenSharing) {
      c.stopScreenShare()
      setScreenSharing(false)
    } else {
      c.startScreenShare()
    }
    sync(c)
  }, [canScreenShare, screenSharing, sync])

  const muteRemoteParticipant = React.useCallback(
    async (sessionId: string) => {
      const c = callRef.current
      if (!c || !isHost) return
      await c.updateParticipant(sessionId, { setAudio: false })
      c.sendAppMessage(
        { type: 'mute', target: sessionId, muted: true },
        '*',
      )
      sync(c)
    },
    [isHost, sync],
  )

  const sendChat = React.useCallback(
    (text: string) => {
      const trimmed = text.trim()
      if (!trimmed) return
      const c = callRef.current
      const id = crypto.randomUUID()
      const sentAt = formatLiveSentAt()
      const msg: LiveChatMessage = {
        id,
        authorName,
        text: trimmed,
        sentAt,
      }
      setMessages((m) => [...m, msg])
      c?.sendAppMessage(
        {
          kind: 'chat',
          id,
          text: trimmed,
          authorName,
          sentAt,
          audience: 'everyone',
        },
        '*',
      )
    },
    [authorName],
  )

  const sendReaction = React.useCallback(
    (emoji: string) => {
      const c = callRef.current
      const id = crypto.randomUUID()
      const sentAt = formatLiveSentAt()
      setFloatingReactions((r) => [...r, { id, emoji }])
      window.setTimeout(() => {
        setFloatingReactions((r) => r.filter((x) => x.id !== id))
      }, 2600)
      c?.sendAppMessage(
        {
          kind: 'reaction',
          id,
          emoji,
          authorName,
          sentAt,
          audience: 'everyone',
        },
        '*',
      )
    },
    [authorName],
  )

  const leaveDaily = React.useCallback(async () => {
    leavingRef.current = true
    const c = callRef.current
    if (c) {
      await c.leave().catch(() => {})
      c.destroy()
      callRef.current = null
    }
  }, [])

  const { featured, grid } = pickFeatured(tiles)
  const videoTracks = new Map(
    tiles.map((t) => [t.sessionId, t.videoTrack] as const),
  )
  const roster = tiles.map((t) => {
    const { videoTrack, sessionId, ...rest } = t
    void videoTrack
    void sessionId
    return rest
  })

  return {
    loading,
    error,
    roomEnded,
    isHost,
    canSpeak,
    canUseVideo: canUseVideoNow,
    featured,
    gridTiles: grid,
    roster,
    videoTracks,
    messages,
    floatingReactions,
    participantCount: tiles.length,
    muted,
    videoOff,
    handRaised,
    screenSharing,
    mutedByHostNotice,
    canScreenShare,
    setMuted,
    setVideoOff,
    setHandRaised,
    toggleScreenShare,
    muteRemoteParticipant,
    sendChat,
    sendReaction,
    leaveDaily,
  }
}