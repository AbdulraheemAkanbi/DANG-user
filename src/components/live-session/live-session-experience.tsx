"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  Clock,
  Hand,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  MoreHorizontal,
  MonitorOff,
  PhoneOff,
  ScreenShare,
  Search,
  Send,
  Smile,
  Users,
  Video,
  VideoOff,
  Volume2,
  X,
} from "lucide-react";

import {
  useSpaceLiveHandMutation,
  useSpaceLiveHandsQuery,
  useSpaceLiveSpeakerMutation,
} from "@/app/spaces/api-requests";
import { useAuthSession } from "@/app/signin/request";
import { useEventDailyLobby } from "@/hooks/use-event-daily-lobby";
import { useLiveDailyRoom, type LiveRoomKind } from "@/hooks/use-live-daily-room";
import { handleApiError } from "@/lib/api-error";
import { LiveParticipantVideo } from "@/components/live-session/live-participant-video";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { LiveJoinCredentials } from "@/lib/live-session/join-credentials";
import type {
  LiveChatMessage,
  LiveSessionMeta,
  LiveStageParticipant,
} from "@/lib/live-session/types";
import { cn } from "@/lib/utils";

type LivePhase = "waiting" | "live";
type LiveDrawer = "closed" | "chat" | "participants";

type LiveSessionExperienceProps = {
  backHref: string;
  backLabel: string;
  session: LiveSessionMeta;
  liveBasePath: string;
  eventId: string;
  hasLiveRoom?: boolean;
  startsAtIso?: string;
  authorName?: string;
  roomKind: LiveRoomKind;
  spaceId?: string;
  fetchJoinCredentials: () => Promise<LiveJoinCredentials>;
  onHostEndRoom?: () => Promise<void>;
};

const LIVE_REACTION_EMOJIS = ["👏", "❤️", "🔥", "😂", "🎉"] as const;

export function LiveSessionExperience({
  backHref,
  backLabel,
  session,
  liveBasePath,
  eventId,
  hasLiveRoom = false,
  startsAtIso,
  authorName = "You",
  roomKind,
  spaceId,
  fetchJoinCredentials,
  onHostEndRoom,
}: LiveSessionExperienceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phase: LivePhase =
    roomKind === "space"
      ? "live"
      : searchParams.get("phase") === "live"
        ? "live"
        : "waiting";
  const drawer: LiveDrawer =
    searchParams.get("drawer") === "chat"
      ? "chat"
      : searchParams.get("drawer") === "participants"
        ? "participants"
        : "closed";

  const setQuery = React.useCallback(
    (next: { phase?: LivePhase; drawer?: LiveDrawer }) => {
      const params = new URLSearchParams(searchParams.toString());
      if (next.phase) params.set("phase", next.phase);
      if (next.drawer) {
        if (next.drawer === "closed") params.delete("drawer");
        else params.set("drawer", next.drawer);
      }
      const q = params.toString();
      router.push(q ? `${liveBasePath}?${q}` : liveBasePath);
    },
    [liveBasePath, router, searchParams],
  );

  const eventLobby = useEventDailyLobby(
    roomKind === "event" && phase === "waiting",
    fetchJoinCredentials,
    authorName,
  );

  const enterLiveFromWaiting = React.useCallback(async () => {
    if (roomKind === "event") {
      await eventLobby.leaveLobbyBeforeLive();
    }
    setQuery({ phase: "live", drawer: "closed" });
  }, [eventLobby, roomKind, setQuery]);

  if (phase === "waiting") {
    return (
      <LiveWaitingView
        backHref={backHref}
        backLabel={backLabel}
        session={session}
        startsAtIso={startsAtIso}
        hasLiveRoom={hasLiveRoom}
        waitingPeers={eventLobby.peers}
        waitingOverflow={eventLobby.overflowCount}
        lobbyLoading={eventLobby.loading}
        lobbyError={eventLobby.error}
        onJoinLive={() => void enterLiveFromWaiting()}
        onLeave={() => router.push(backHref)}
      />
    );
  }

  if (!hasLiveRoom) {
    return (
      <LiveUnavailable
        backHref={backHref}
        backLabel={backLabel}
        message="This event does not have a live room yet."
      />
    );
  }

  return (
    <LiveRoomView
      backHref={backHref}
      backLabel={backLabel}
      eventId={eventId}
      session={session}
      roomKind={roomKind}
      spaceId={spaceId}
      drawer={drawer}
      authorName={authorName}
      fetchJoinCredentials={fetchJoinCredentials}
      onHostEndRoom={onHostEndRoom}
      onDrawerChange={(d) => setQuery({ phase: "live", drawer: d })}
      onLeave={() => router.push(backHref)}
    />
  );
}

function LiveUnavailable({
  backHref,
  backLabel,
  message,
}: {
  backHref: string;
  backLabel: string;
  message: string;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-[#0B0D17] px-6 text-center text-white">
      <p className="text-sm text-white/70">{message}</p>
      <Link
        href={backHref}
        className="rounded-full bg-white px-6 py-2 text-sm font-semibold text-neutral-black"
      >
        {backLabel}
      </Link>
    </div>
  );
}

function LiveWaitingView({
  backHref,
  backLabel,
  session,
  startsAtIso,
  hasLiveRoom,
  waitingPeers = [],
  waitingOverflow = 0,
  lobbyLoading = false,
  lobbyError = null,
  onJoinLive,
  onLeave,
}: {
  backHref: string;
  backLabel: string;
  session: LiveSessionMeta;
  startsAtIso?: string;
  hasLiveRoom: boolean;
  waitingPeers?: { id: string; name: string; initials: string }[];
  waitingOverflow?: number;
  lobbyLoading?: boolean;
  lobbyError?: string | null;
  onJoinLive: () => void;
  onLeave: () => void;
}) {
  const [joining, setJoining] = React.useState(false);
  const [seconds, setSeconds] = React.useState(() => {
    if (!startsAtIso) return 12 * 60 + 30;
    const diff = Math.floor((new Date(startsAtIso).getTime() - Date.now()) / 1000);
    return Math.max(0, diff);
  });

  React.useEffect(() => {
    const id = setInterval(() => {
      setSeconds((s) => {
        if (startsAtIso) {
          const diff = Math.floor(
            (new Date(startsAtIso).getTime() - Date.now()) / 1000,
          );
          return Math.max(0, diff);
        }
        return s > 0 ? s - 1 : 0;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [startsAtIso]);

  const timerLabel = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}s`;

  const hostInitials =
    session.hostInitials
    ?? session.hostName
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  const presenterLine = [session.presenterName ?? session.hostName, session.scheduleLabel]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#0B0D17] text-white">
      <header className="flex items-start justify-between gap-3 px-4 pb-4 pt-4 sm:gap-4 sm:px-6 sm:pt-5">
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
          <Link
            href={backHref}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-white hover:bg-white/10 sm:px-4"
          >
            <ChevronLeft className="size-4" />
            {backLabel}
          </Link>
          <div className="min-w-0 border-l border-white/10 pl-3 sm:pl-4">
            <h1 className="text-[18px] font-bold leading-tight tracking-tight text-white">
              {session.title}
            </h1>
            <p className="mt-1.5 flex items-center gap-2 text-[14px] text-white/65">
              <Avatar
                initials={hostInitials}
                color={session.hostColor ?? "#817CE6"}
                size="sm"
                className="size-7 shrink-0 text-[10px] sm:size-8"
              />
              <span className="min-w-0 leading-snug">
                Hosted by{" "}
                <span className="font-semibold text-white/90">
                  {session.hostName}
                </span>
                {session.categoryLabel ? (
                  <>
                    <span className="text-white/40"> · </span>
                    {session.categoryLabel}
                  </>
                ) : null}
              </span>
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 pt-1 text-xs text-white/80 sm:text-sm">
          <Clock className="size-4" />
          <span className="whitespace-nowrap">
            Starts in:{" "}
            <span className="font-semibold text-white">{timerLabel}</span>
          </span>
        </div>
      </header>

      <CenterContent className="flex flex-1 flex-col items-center justify-center px-4 pb-28 pt-6 sm:px-6">
        <div className="flex size-[88px] items-center justify-center rounded-full bg-[#2A2540] ring-1 ring-white/10 sm:size-24">
          <Video
            className="size-9 text-white/90 sm:size-10"
            strokeWidth={1.5}
          />
        </div>

        <h2 className="mt-8 text-center text-[18px] font-bold">
          {session.subtitle}
        </h2>
        <p className="mt-2 text-center text-[14px] text-white/55">{presenterLine}</p>

        <div className="mt-10 w-full max-w-3xl rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
            Also waiting
          </p>
          {lobbyLoading ? (
            <p className="mt-4 text-center text-sm text-white/55">Connecting…</p>
          ) : lobbyError ? (
            <p className="mt-4 text-center text-sm text-white/55">{lobbyError}</p>
          ) : waitingPeers.length > 0 ? (
            <ul className="mt-4 flex flex-wrap items-end justify-center gap-4">
              {waitingPeers.map((peer) => (
                <li key={peer.id} className="flex w-14 flex-col items-center gap-1.5">
                  <Avatar
                    initials={peer.initials}
                    size="md"
                    className="size-11 text-xs ring-2 ring-white/10"
                  />
                  <span className="max-w-[4.5rem] truncate text-[11px] text-white/70">
                    {peer.name}
                  </span>
                </li>
              ))}
              {waitingOverflow > 0 ? (
                <li className="flex size-11 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-white/80 ring-2 ring-white/10">
                  +{waitingOverflow}
                </li>
              ) : null}
            </ul>
          ) : (
            <p className="mt-4 text-center text-sm text-white/55">
              You&apos;re early. Others will show up here as they join.
            </p>
          )}
        </div>

        {!hasLiveRoom ? (
          <p className="mt-8 max-w-md text-center text-sm text-white/55">
            This event does not have a live room yet. Check back when the host
            goes live.
          </p>
        ) : null}
      </CenterContent>

      <BottomBar>
        {hasLiveRoom ? (
          <Button
            type="button"
            disabled={joining || lobbyLoading}
            className="h-12 w-full max-w-lg rounded-full border-0 bg-[#C4B5FD] text-base font-semibold text-[#1a1033] shadow-lg hover:bg-[#d4c7fd] disabled:opacity-60"
            onClick={() => {
              setJoining(true);
              Promise.resolve(onJoinLive()).finally(() => setJoining(false));
            }}
          >
            {joining ? "Joining…" : "Join live room"}
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            className="h-12 w-full max-w-lg rounded-full text-white/80 hover:bg-white/10"
            onClick={onLeave}
          >
            <PhoneOff className="mr-2 size-4" />
            Back
          </Button>
        )}
      </BottomBar>
    </div>
  );
}

function LiveRoomView({
  backHref,
  backLabel,
  eventId,
  session,
  roomKind,
  spaceId,
  drawer,
  authorName,
  fetchJoinCredentials,
  onHostEndRoom,
  onDrawerChange,
  onLeave,
}: {
  backHref: string;
  backLabel: string;
  eventId: string;
  session: LiveSessionMeta;
  roomKind: LiveRoomKind;
  spaceId?: string;
  drawer: LiveDrawer;
  authorName: string;
  fetchJoinCredentials: () => Promise<LiveJoinCredentials>;
  onHostEndRoom?: () => Promise<void>;
  onDrawerChange: (d: LiveDrawer) => void;
  onLeave: () => void;
}) {
  const authSession = useAuthSession();
  const localUserId = authSession.data?.id;

  const handMutation = useSpaceLiveHandMutation(spaceId ?? "", eventId);
  const speakerMutation = useSpaceLiveSpeakerMutation(spaceId ?? "", eventId);

  const onHandRaisedChange = React.useCallback(
    async (raised: boolean) => {
      if (roomKind !== "space" || !spaceId) return;
      await handMutation.mutateAsync(raised);
    },
    [handMutation, roomKind, spaceId],
  );

  const daily = useLiveDailyRoom({
    enabled: true,
    authorName,
    roomKind,
    localUserId,
    fetchJoinCredentials,
    onHandRaisedChange:
      roomKind === "space" && spaceId ? onHandRaisedChange : undefined,
  });

  const handsQuery = useSpaceLiveHandsQuery(
    spaceId ?? "",
    eventId,
    Boolean(spaceId && roomKind === "space" && daily.isHost),
  );

  const [chatText, setChatText] = React.useState("");
  const [reactionOpen, setReactionOpen] = React.useState(false);
  const [participantFilter, setParticipantFilter] = React.useState<
    "all" | "speakers" | "listeners"
  >("all");

  const { featured, gridTiles, videoTracks, messages: roomMessages, roster } =
    daily;

  const sendChat = () => {
    const text = chatText.trim();
    if (!text) return;
    daily.sendChat(text);
    setChatText("");
  };

  const raisedUserIds = React.useMemo(
    () => new Set((handsQuery.data ?? []).map((h) => h.userId)),
    [handsQuery.data],
  );

  const rosterWithHands = roster.map((p) => ({
    ...p,
    handRaised:
      p.handRaised
      || (p.userId ? raisedUserIds.has(p.userId) : false),
  }));

  const filteredRoster = rosterWithHands.filter((p) => {
    if (participantFilter === "speakers")
      return p.role === "speaker" || p.role === "host";
    if (participantFilter === "listeners") return p.role === "listener";
    return true;
  });

  const handleInviteSpeaker = async (userId: string) => {
    if (!spaceId || !daily.isHost) return;
    try {
      await speakerMutation.mutateAsync({ userId, invite: true });
      await handsQuery.refetch();
    } catch (err) {
      handleApiError(err, { fallback: "Couldn't invite this speaker." });
    }
  };

  const handleRemoveSpeaker = async (userId: string) => {
    if (!spaceId) return;
    try {
      await speakerMutation.mutateAsync({ userId, invite: false });
    } catch (err) {
      handleApiError(err, { fallback: "Couldn't move them to listeners." });
    }
  };

  const handleLeave = async () => {
    await daily.leaveDaily();
    onLeave();
  };

  const handleEndRoom = async () => {
    if (!daily.isHost || !onHostEndRoom) return;
    try {
      await onHostEndRoom();
      await daily.leaveDaily();
      onLeave();
    } catch (err) {
      handleApiError(err, { fallback: "Couldn't end the room." });
    }
  };

  if (daily.roomEnded) {
    return (
      <LiveUnavailable
        backHref={backHref}
        backLabel={backLabel}
        message={
          roomKind === "space"
            ? "This live room has ended."
            : "This session has ended."
        }
      />
    );
  }

  if (daily.loading) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-[#0B0D17] text-white">
        <Loader2 className="size-10 animate-spin text-primary-400" />
      </div>
    );
  }

  if (daily.error) {
    return (
      <div className="flex h-[100dvh] flex-col items-center justify-center gap-4 bg-[#0B0D17] px-6 text-center text-white">
        <p className="text-sm text-white/70">{daily.error}</p>
        <p className="text-[10px] text-white/35">Event {eventId}</p>
        <Link
          href={backHref}
          className="rounded-full bg-white px-6 py-2 text-sm font-semibold text-neutral-black"
        >
          {backLabel}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden bg-[#0B0D17] text-white">
      <header className="flex shrink-0 flex-wrap items-start justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <Link
            href={backHref}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-white/90 hover:bg-white/10"
          >
            <ChevronLeft className="size-3.5" />
            {backLabel}
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{session.title}</p>
            <p className="truncate text-xs text-white/55">
              Hosted by {session.hostName}
              {session.categoryLabel ? ` · ${session.categoryLabel}` : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-white/70">
            <Users className="size-4" />
            {daily.participantCount}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-red-500 px-2 py-0.5 text-[10px] font-bold uppercase">
            <span className="size-1.5 rounded-full bg-white" />
            Live
          </span>
        </div>
      </header>

      {daily.mutedByHostNotice ? (
        <div className="shrink-0 border-b border-amber-500/30 bg-amber-500/15 px-4 py-2 text-center text-xs text-amber-100">
          {daily.mutedByHostNotice}
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-3 sm:p-4">
          {daily.floatingReactions.length > 0 ? (
            <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
              {daily.floatingReactions.map((r) => (
                <span
                  key={r.id}
                  className="absolute bottom-1/3 left-1/2 animate-bounce text-4xl"
                >
                  {r.emoji}
                </span>
              ))}
            </div>
          ) : null}
          <ParticipantTileLarge
            participant={featured}
            videoTrack={videoTracks?.get(featured.id)}
            className="mb-2 shrink-0"
          />
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden [scrollbar-width:thin]">
            <div className="grid grid-cols-2 gap-2 pb-1 sm:grid-cols-3 lg:grid-cols-4">
              {gridTiles.map((p) => (
                <ParticipantTile
                  key={p.id}
                  participant={p}
                  videoTrack={videoTracks?.get(p.id)}
                />
              ))}
            </div>
          </div>
        </div>

        {drawer !== "closed" ? (
          <aside className="flex min-h-0 w-full max-h-[min(50dvh,28rem)] flex-1 flex-col overflow-hidden border-t border-white/10 bg-[#12141F] lg:max-h-none lg:h-auto lg:max-w-[380px] lg:flex-none lg:w-[340px] lg:border-l lg:border-t-0 xl:w-[380px]">
            <DrawerTabs drawer={drawer} onDrawerChange={onDrawerChange} />
            {drawer === "chat" ? (
              <LiveChatPanel
                messages={roomMessages}
                chatText={chatText}
                onChatTextChange={setChatText}
                onSend={sendChat}
              />
            ) : (
              <LiveParticipantsPanel
                filter={participantFilter}
                onFilterChange={setParticipantFilter}
                roster={filteredRoster}
                isHost={daily.isHost}
                roomKind={roomKind}
                localUserId={localUserId}
                onMuteParticipant={(sessionId) =>
                  void daily.muteRemoteParticipant(sessionId)
                }
                onInviteSpeaker={
                  spaceId
                    ? (userId) => void handleInviteSpeaker(userId)
                    : undefined
                }
                onRemoveSpeaker={
                  spaceId
                    ? (userId) => void handleRemoveSpeaker(userId)
                    : undefined
                }
              />
            )}
          </aside>
        ) : null}
      </div>

      <ControlBar
        muted={daily.muted}
        videoOff={daily.videoOff}
        handRaised={daily.handRaised}
        screenSharing={daily.screenSharing}
        canSpeak={daily.canSpeak}
        canUseVideo={daily.canUseVideo}
        canScreenShare={daily.canScreenShare}
        isHost={daily.isHost}
        drawer={drawer}
        reactionOpen={reactionOpen}
        onReactionOpenChange={setReactionOpen}
        onToggleMute={() => void daily.setMuted(!daily.muted)}
        onToggleVideo={() => void daily.setVideoOff(!daily.videoOff)}
        onToggleHand={() => void daily.setHandRaised(!daily.handRaised)}
        onToggleScreenShare={() => daily.toggleScreenShare()}
        onReact={(emoji) => daily.sendReaction(emoji)}
        onEndRoom={
          daily.isHost && onHostEndRoom
            ? () => void handleEndRoom()
            : undefined
        }
        onDrawerChange={onDrawerChange}
        onLeave={() => void handleLeave()}
      />
    </div>
  );
}

function ParticipantTileLarge({
  participant,
  videoTrack,
  className,
}: {
  participant: LiveStageParticipant;
  videoTrack?: MediaStreamTrack | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex h-[338px] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#1A1D2E]",
        className,
      )}
    >
      {participant.videoOn && videoTrack ? (
        <LiveParticipantVideo
          track={videoTrack}
          className="absolute inset-0 size-full object-cover"
        />
      ) : participant.videoOn ? (
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/40 to-[#1A1D2E]" />
      ) : (
        <Avatar
          initials={participant.initials}
          color={participant.color}
          size="lg"
          className="size-20 text-2xl"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 py-2">
        <p className="text-sm font-semibold">
          {participant.name}
          {participant.role === "host" ? " — Host" : ""}
          {participant.screenSharing ? (
            <span className="ml-2 rounded bg-sky-500/80 px-1.5 py-0.5 text-[10px] font-bold uppercase">
              Screen
            </span>
          ) : null}
        </p>
      </div>
      <div className="absolute right-2 top-2 flex gap-1">
        {participant.handRaised ? (
          <span className="rounded-full bg-amber-500/90 p-1.5">
            <Hand className="size-3.5 text-white" />
          </span>
        ) : null}
        {participant.micMuted ? (
          <span className="rounded-full bg-red-500/90 p-1.5">
            <MicOff className="size-3.5 text-white" />
          </span>
        ) : (
          <span className="rounded-full bg-emerald-500/90 p-1.5">
            <Volume2 className="size-3.5 text-white" />
          </span>
        )}
      </div>
    </div>
  );
}

function ParticipantTile({
  participant,
  videoTrack,
}: {
  participant: LiveStageParticipant;
  videoTrack?: MediaStreamTrack | null;
}) {
  return (
    <div className="relative flex h-[211px] w-full items-center justify-center overflow-hidden rounded-xl bg-[#1A1D2E]">
      {participant.videoOn && videoTrack ? (
        <LiveParticipantVideo
          track={videoTrack}
          className="absolute inset-0 size-full object-cover"
        />
      ) : participant.videoOn ? (
        <div className="absolute inset-0 bg-gradient-to-br from-slate-700/50 to-[#1A1D2E]" />
      ) : (
        <Avatar
          initials={participant.initials}
          color={participant.color}
          size="md"
          className="size-12"
        />
      )}
      <p className="absolute bottom-1.5 left-2 text-[10px] font-medium sm:text-xs">
        {participant.name}
        {participant.role === "speaker" ? (
          <span className="text-white/50"> · Speaker</span>
        ) : null}
      </p>
      {participant.micMuted ? (
        <MicOff className="absolute right-1.5 top-1.5 size-3.5 text-red-400" />
      ) : null}
    </div>
  );
}

function LiveChatPanel({
  messages,
  chatText,
  onChatTextChange,
  onSend,
}: {
  messages: LiveChatMessage[];
  chatText: string;
  onChatTextChange: (v: string) => void;
  onSend: () => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]",
          messages.length === 0
            ? "flex flex-col px-3 py-3"
            : "px-3 py-3",
        )}
      >
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
            <MessageCircle className="size-10 text-white/20" />
            <p className="mt-3 font-semibold">Start a conversation</p>
            <p className="mt-1 text-xs text-white/50">
              Send a message everyone in the room can see.
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {messages.map((m) => (
              <li key={m.id}>
                <p className="text-xs font-bold">{m.authorName}</p>
                <p className="text-[10px] text-white/45">{m.sentAt}</p>
                <p className="mt-1 text-sm text-white/90">{m.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="shrink-0 border-t border-white/10 p-3">
        <p className="mb-2 text-xs text-white/50">
          To: <span className="font-semibold text-white">Everyone</span>
        </p>
        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0B0D17] px-3 py-2">
          <input
            value={chatText}
            onChange={(e) => onChatTextChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSend();
            }}
            placeholder="Send a message..."
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/35"
          />
          <button type="button" className="text-white/50 hover:text-white" aria-label="Emoji">
            <Smile className="size-5" />
          </button>
          <button
            type="button"
            className="text-primary-400 hover:text-primary-300"
            onClick={onSend}
            aria-label="Send"
          >
            <Send className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function LiveParticipantsPanel({
  filter,
  onFilterChange,
  roster,
  isHost,
  roomKind,
  localUserId,
  onMuteParticipant,
  onInviteSpeaker,
  onRemoveSpeaker,
}: {
  filter: "all" | "speakers" | "listeners";
  onFilterChange: (f: "all" | "speakers" | "listeners") => void;
  roster: (LiveStageParticipant & { isYou?: boolean })[];
  isHost: boolean;
  roomKind: LiveRoomKind;
  localUserId?: string;
  onMuteParticipant?: (sessionId: string) => void;
  onInviteSpeaker?: (userId: string) => void;
  onRemoveSpeaker?: (userId: string) => void;
}) {
  const filters = [
    { id: "all" as const, label: "All" },
    { id: "speakers" as const, label: "Speakers" },
    { id: "listeners" as const, label: "Listeners" },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="shrink-0 px-3 pt-2">
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#0B0D17] px-3 py-2">
          <Search className="size-4 text-white/40" />
          <input
            placeholder="Find what you're looking for"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/35"
          />
        </div>
        <div className="mt-3 flex gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onFilterChange(f.id)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium",
                filter === f.id
                  ? "bg-primary-500 text-white"
                  : "bg-white/10 text-white/70",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 [scrollbar-width:thin]">
        {roster.map((p) => (
          <li
            key={p.id}
            className="flex items-center justify-between gap-2 border-b border-white/5 py-2.5 last:border-0"
          >
            <div className="flex min-w-0 items-center gap-2">
              <Avatar initials={p.initials} color={p.color} size="sm" />
              <div className="min-w-0">
                <span className="truncate text-sm font-medium">
                  {p.name}
                  {p.isYou ? " (You)" : ""}
                </span>
                {p.handRaised ? (
                  <p className="text-[10px] font-semibold text-amber-300">
                    Hand raised
                  </p>
                ) : null}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {p.micMuted ? (
                <MicOff className="size-4 text-red-400" />
              ) : (
                <Mic className="size-4 text-emerald-400" />
              )}
              {p.screenSharing ? (
                <ScreenShare className="size-4 text-sky-400" />
              ) : p.videoOn ? (
                <Video className="size-4 text-emerald-400" />
              ) : (
                <VideoOff className="size-4 text-white/35" />
              )}
              {isHost && !p.isYou && p.role !== "host" ? (
                <button
                  type="button"
                  className="rounded-md px-2 py-1 text-[10px] font-bold text-white/70 hover:bg-white/10"
                  onClick={() => onMuteParticipant?.(p.id)}
                  aria-label={`Mute ${p.name}`}
                >
                  Mute
                </button>
              ) : null}
              {roomKind === "space"
              && p.userId
              && p.role === "listener"
              && (isHost || p.handRaised) ? (
                <button
                  type="button"
                  className="rounded-md bg-primary-500/80 px-2 py-1 text-[10px] font-bold text-white hover:bg-primary-500"
                  onClick={() => onInviteSpeaker?.(p.userId!)}
                >
                  Speak
                </button>
              ) : null}
              {roomKind === "space"
              && p.userId
              && p.role === "speaker"
              && (isHost || p.userId === localUserId) ? (
                <button
                  type="button"
                  className="rounded-md px-2 py-1 text-[10px] font-bold text-white/70 hover:bg-white/10"
                  onClick={() => onRemoveSpeaker?.(p.userId!)}
                >
                  Listener
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DrawerTabs({
  drawer,
  onDrawerChange,
}: {
  drawer: LiveDrawer;
  onDrawerChange: (d: LiveDrawer) => void;
}) {
  return (
    <div className="flex shrink-0 items-center border-b border-white/10 px-2">
      <button
        type="button"
        className={cn(
          "flex-1 border-b-2 py-3 text-sm font-semibold",
          drawer === "chat"
            ? "border-primary-500 text-white"
            : "border-transparent text-white/50",
        )}
        onClick={() => onDrawerChange("chat")}
      >
        Chat
      </button>
      <button
        type="button"
        className={cn(
          "flex-1 border-b-2 py-3 text-sm font-semibold",
          drawer === "participants"
            ? "border-primary-500 text-white"
            : "border-transparent text-white/50",
        )}
        onClick={() => onDrawerChange("participants")}
      >
        Participants
      </button>
      <button
        type="button"
        className="p-2 text-white/50 hover:text-white"
        onClick={() => onDrawerChange("closed")}
        aria-label="Close panel"
      >
        <X className="size-5" />
      </button>
    </div>
  );
}

function ControlBar({
  muted,
  videoOff,
  handRaised,
  screenSharing,
  canSpeak,
  canUseVideo,
  canScreenShare,
  isHost,
  drawer,
  reactionOpen,
  onReactionOpenChange,
  onToggleMute,
  onToggleVideo,
  onToggleHand,
  onToggleScreenShare,
  onReact,
  onEndRoom,
  onDrawerChange,
  onLeave,
}: {
  muted: boolean;
  videoOff: boolean;
  handRaised: boolean;
  screenSharing: boolean;
  canSpeak: boolean;
  canUseVideo: boolean;
  canScreenShare: boolean;
  isHost: boolean;
  drawer: LiveDrawer;
  reactionOpen: boolean;
  onReactionOpenChange: (open: boolean) => void;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onToggleHand: () => void;
  onToggleScreenShare: () => void;
  onReact: (emoji: string) => void;
  onEndRoom?: () => void;
  onDrawerChange: (d: LiveDrawer) => void;
  onLeave: () => void;
}) {
  return (
    <footer className="relative flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/10 px-3 py-3 sm:px-5">
      <div className="flex items-center gap-1 sm:gap-2">
        {canSpeak ? (
          <ControlChip
            icon={muted ? MicOff : Mic}
            active={muted}
            label="Mic"
            onClick={onToggleMute}
          />
        ) : null}
        {canUseVideo ? (
          <ControlChip
            icon={videoOff ? VideoOff : Video}
            active={videoOff}
            label="Camera"
            onClick={onToggleVideo}
          />
        ) : null}
        {canScreenShare ? (
          <ControlChip
            icon={screenSharing ? MonitorOff : ScreenShare}
            active={screenSharing}
            label="Share"
            onClick={onToggleScreenShare}
          />
        ) : null}
        <ControlChip icon={MoreHorizontal} label="More" onClick={() => {}} />
      </div>
      <div className="relative flex items-center gap-1 sm:gap-2">
        <ControlChip
          icon={Hand}
          label="Hand"
          active={handRaised}
          onClick={onToggleHand}
        />
        <ControlChip
          icon={Smile}
          label="React"
          active={reactionOpen}
          onClick={() => onReactionOpenChange(!reactionOpen)}
        />
        {reactionOpen ? (
          <div className="absolute bottom-full right-0 z-30 mb-2 flex gap-1 rounded-2xl border border-white/15 bg-[#12141F] p-2 shadow-xl">
            {LIVE_REACTION_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="rounded-lg px-2 py-1 text-xl hover:bg-white/10"
                onClick={() => {
                  onReact(emoji);
                  onReactionOpenChange(false);
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        ) : null}
        {isHost && onEndRoom ? (
          <button
            type="button"
            onClick={onEndRoom}
            className="hidden h-11 rounded-full border border-red-400/60 px-3 text-xs font-bold text-red-300 sm:inline-flex"
          >
            End room
          </button>
        ) : null}
        <button
          type="button"
          onClick={onLeave}
          className="flex h-11 items-center gap-1 rounded-full bg-red-500 px-4 text-sm font-bold text-white"
          aria-label="Leave"
        >
          <PhoneOff className="size-4" />
        </button>
      </div>
      <div className="flex items-center gap-1 sm:gap-2">
        <ControlChip
          icon={MessageCircle}
          label="Chat"
          active={drawer === "chat"}
          onClick={() =>
            onDrawerChange(drawer === "chat" ? "closed" : "chat")
          }
        />
        <ControlChip
          icon={Users}
          label="People"
          active={drawer === "participants"}
          onClick={() =>
            onDrawerChange(
              drawer === "participants" ? "closed" : "participants",
            )
          }
        />
        <ControlChip icon={MoreHorizontal} label="Menu" onClick={() => {}} />
      </div>
    </footer>
  );
}

function ControlChip({
  icon: Icon,
  label,
  onClick,
  active,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "flex size-10 items-center justify-center rounded-full sm:size-11",
        active ? "bg-white text-neutral-black" : "bg-white/10 text-white",
      )}
    >
      <Icon className="size-5" />
    </button>
  );
}

function CenterContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={className}>{children}</div>;
}

function BottomBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 flex justify-center px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}
