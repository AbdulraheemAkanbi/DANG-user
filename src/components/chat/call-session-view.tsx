'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import Daily from '@daily-co/daily-js'
import type { DailyCall } from '@daily-co/daily-js'
import {
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Monitor,
  PhoneOff,
  Video,
  VideoOff,
} from 'lucide-react'

import {
  useEndChatCallMutation,
  useJoinChatCallMutation,
} from '@/app/(app)/chat/api-requests'
import { useChatStream } from '@/components/chat/chat-stream-provider'
import { getApiErrorMessage } from '@/lib/api-error'
import {
  channelAvatarMeta,
  channelDisplayTitle,
} from '@/lib/chat/channel-display'
import {
  chatThreadPath,
  decodeChannelKey,
  type ChatChannelRef,
} from '@/lib/chat/channel-route'
import { cn } from '@/lib/utils'
type CallSessionViewProps = {
  channelRef: ChatChannelRef
}

export function CallSessionView({
  channelRef,
}: CallSessionViewProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const mode = searchParams.get('mode') === 'video' ? 'video' : 'audio'
  const { client, userId } = useChatStream()

  const joinMutation = useJoinChatCallMutation()
  const endMutation = useEndChatCallMutation()

  const [title, setTitle] = React.useState('Call')
  const [initials, setInitials] = React.useState('?')
  const [color, setColor] = React.useState('#817CE6')
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [elapsed, setElapsed] = React.useState(0)
  const [muted, setMuted] = React.useState(false)
  const [videoOff, setVideoOff] = React.useState(mode === 'audio')

  const callRef = React.useRef<DailyCall | null>(null)
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!client || !userId) return
    const ch = client.channel(channelRef.type, channelRef.id)
    ch.watch()
      .then(() => {
        setTitle(channelDisplayTitle(ch))
        const meta = channelAvatarMeta(ch, userId)
        setInitials(meta.initials)
        setColor(meta.color)
      })
      .catch(() => {})
  }, [channelRef, client, userId])

  React.useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined
    let cancelled = false

    async function start() {
      try {
        const creds = await joinMutation.mutateAsync(channelRef.id)
        if (cancelled || !creds.roomUrl) {
          setError('No active call to join.')
          setLoading(false)
          return
        }

        const joinOpts = {
          url: creds.roomUrl,
          token: creds.token || undefined,
        }

        if (mode === 'video' && containerRef.current) {
          const frame = Daily.createFrame(containerRef.current, {
            showLeaveButton: false,
            showFullscreenButton: false,
            showParticipantsBar: false,
            showUserNameChangeUI: false,
            iframeStyle: {
              width: '100%',
              height: '100%',
              border: '0',
              borderRadius: '0',
            },
          })
          callRef.current = frame
          await frame.join(joinOpts)
        } else {
          const daily = Daily.createCallObject({
            subscribeToTracksAutomatically: true,
          })
          callRef.current = daily
          await daily.join(joinOpts)
          await daily.setLocalVideo(false)
        }

        setLoading(false)
        timer = setInterval(() => setElapsed((s) => s + 1), 1000)
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, 'Could not join call'))
          setLoading(false)
        }
      }
    }

    void start()

    return () => {
      cancelled = true
      if (timer) clearInterval(timer)
      const call = callRef.current
      callRef.current = null
      if (call) {
        void call.leave()
        call.destroy()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- join once per channel/mode
  }, [channelRef.id, mode])

  const formatElapsed = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${String(s).padStart(2, '0')}`
  }

  const hangUp = async () => {
    try {
      await endMutation.mutateAsync(channelRef.id)
    } catch {
      /* local leave still runs */
    }
    const call = callRef.current
    if (call) {
      await call.leave()
      call.destroy()
      callRef.current = null
    }
    router.push(chatThreadPath(channelRef))
  }

  const toggleMute = async () => {
    const call = callRef.current
    if (!call) return
    const next = !muted
    await call.setLocalAudio(!next)
    setMuted(next)
  }

  const toggleVideo = async () => {
    const call = callRef.current
    if (!call) return
    const next = !videoOff
    await call.setLocalVideo(!next)
    setVideoOff(next)
  }

  if (loading) {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-neutral-black/90">
        <Loader2 className="size-10 animate-spin text-white" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-4 bg-neutral-background px-6 text-center">
        <p className="text-sm text-neutral-secondary">{error}</p>
        <Link
          href={chatThreadPath(channelRef)}
          className="rounded-full bg-primary-500 px-6 py-2 text-sm font-bold text-white"
        >
          Back to chat
        </Link>
      </div>
    )
  }

  const isVideo = mode === 'video' && !videoOff

  return (
    <div
      className={cn(
        'relative flex min-h-[100dvh] flex-col overflow-hidden sm:min-h-[calc(100dvh-4rem)] sm:rounded-[20px]',
        isVideo ? 'bg-neutral-black' : 'bg-gradient-to-b from-primary-700 via-primary-800 to-primary-950',
      )}
    >
      {isVideo ? (
        <>
          <div
            ref={containerRef}
            className="relative min-h-0 flex-1 bg-neutral-black"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent px-4 pb-8 pt-4">
            <div className="flex items-center gap-2 text-sm text-white">
              <span className="size-2 rounded-full bg-rose-500" aria-hidden />
              <span className="font-bold">{title}</span>
              <span className="text-white/75">{formatElapsed(elapsed)}</span>
            </div>
            <span className="mt-2 inline-flex rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-medium">
              Encrypted
            </span>
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center px-6 pb-24 text-white">
          <span className="mb-3 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            End-to-end encrypted
          </span>
          <div
            className="relative flex size-32 items-center justify-center rounded-full text-3xl font-bold sm:size-36"
            style={{ backgroundColor: color }}
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-white/10" />
            {initials}
          </div>
          <h1 className="mt-6 text-center text-xl font-bold sm:text-2xl">{title}</h1>
          <p className="mt-1 text-lg tabular-nums text-white/80">
            {formatElapsed(elapsed)}
          </p>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:static sm:gap-3 sm:pb-8">
        <CallControl
          icon={muted ? MicOff : Mic}
          label="Mute"
          onClick={() => void toggleMute()}
          active={muted}
        />
        {mode === 'video' ? (
          <CallControl
            icon={videoOff ? VideoOff : Video}
            label="Camera"
            onClick={() => void toggleVideo()}
            active={!videoOff}
            primary={!videoOff}
          />
        ) : (
          <CallControl icon={Monitor} label="Speaker" onClick={() => {}} primary />
        )}
        <Link
          href={chatThreadPath(channelRef)}
          className="flex size-12 items-center justify-center rounded-full bg-white/10 text-white"
          aria-label="Message"
        >
          <MessageCircle className="size-5" />
        </Link>
        <button
          type="button"
          onClick={() => void hangUp()}
          className="flex size-14 items-center justify-center rounded-full bg-rose-500 text-white"
          aria-label="End call"
        >
          <PhoneOff className="size-6" />
        </button>
      </div>
    </div>
  )
}

function CallControl({
  icon: Icon,
  label,
  onClick,
  active,
  primary,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  onClick: () => void
  active?: boolean
  primary?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        'flex size-12 items-center justify-center rounded-full',
        primary ? 'bg-white text-neutral-black' : 'bg-white/10 text-white',
        active && !primary && 'ring-2 ring-white/40',
      )}
    >
      <Icon className="size-5" />
    </button>
  )
}

export function decodeCallChannelKey(channelKey: string) {
  return decodeChannelKey(channelKey)
}