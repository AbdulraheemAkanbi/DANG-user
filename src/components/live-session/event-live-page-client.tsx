"use client";

import * as React from "react";
import Link from "next/link";

import {
  useEndEventLiveRoomMutation,
  useEventDetailQuery,
  useEventJoinTokenMutation,
} from "@/app/events/api-requests";
import { LiveSessionExperience } from "@/components/live-session/live-session-experience";
import { Loader2 } from "lucide-react";
import {
  eventDetailPath,
  eventReservePath,
} from "@/lib/events/normalize";
import { buildLiveSessionMeta } from "@/lib/live-session/types";
import { eventLivePath } from "@/lib/live-session/paths";

export function EventLivePageClient({ eventId }: { eventId: string }) {
  const detailQuery = useEventDetailQuery(eventId);
  const event = detailQuery.data?.event;
  const joinMutation = useEventJoinTokenMutation(eventId);
  const endMutation = useEndEventLiveRoomMutation(eventId);

  const joinMutationRef = React.useRef(joinMutation);
  joinMutationRef.current = joinMutation;
  const fetchJoinCredentials = React.useCallback(
    () => joinMutationRef.current.mutateAsync(),
    [],
  );

  const onHostEndRoom = React.useCallback(
    () => endMutation.mutateAsync(),
    [endMutation],
  );

  const session = buildLiveSessionMeta(
    event
      ? {
          title: event.title,
          subtitle: event.title,
          hostName: event.organizer || "Host",
          categoryLabel: event.categories.join(" · ") || undefined,
          scheduleLabel: `${event.date} · ${event.time}`,
        }
      : undefined,
  );

  const liveBasePath = eventLivePath(eventId);
  const backHref = eventDetailPath({ id: eventId });

  if (detailQuery.isPending) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#0B0D17]">
        <Loader2 className="size-8 animate-spin text-primary-400" />
      </div>
    );
  }

  const registered = Boolean(event?.userTicketId);

  if (detailQuery.isError || !event) {
    return (
      <LiveAccessGate
        backHref={backHref}
        title="Could not load this event"
        message="It may have been removed or you may need to sign in again."
      />
    );
  }

  if (!registered) {
    return (
      <LiveAccessGate
        backHref={backHref}
        title="RSVP required"
        message="Register for this event to join the live room."
        primaryHref={eventReservePath(event)}
        primaryLabel="RSVP"
      />
    );
  }

  if (!event.hasLiveRoom) {
    return (
      <LiveAccessGate
        backHref={backHref}
        title="Live room not available"
        message="This event does not have an in-app live room yet."
      />
    );
  }

  return (
    <LiveSessionExperience
      backHref={backHref}
      backLabel="Back to event"
      session={session}
      liveBasePath={liveBasePath}
      eventId={eventId}
      roomKind="event"
      hasLiveRoom={Boolean(event.hasLiveRoom)}
      startsAtIso={event.startsAt}
      fetchJoinCredentials={fetchJoinCredentials}
      onHostEndRoom={onHostEndRoom}
      authorName={event.host ?? "You"}
    />
  );
}

function LiveAccessGate({
  backHref,
  title,
  message,
  primaryHref,
  primaryLabel,
}: {
  backHref: string;
  title: string;
  message: string;
  primaryHref?: string;
  primaryLabel?: string;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-[#0B0D17] px-6 text-center text-white">
      <h1 className="text-lg font-bold">{title}</h1>
      <p className="max-w-sm text-sm text-white/70">{message}</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {primaryHref && primaryLabel ? (
          <Link
            href={primaryHref}
            className="rounded-full bg-primary-500 px-6 py-2 text-sm font-semibold text-white"
          >
            {primaryLabel}
          </Link>
        ) : null}
        <Link
          href={backHref}
          className="rounded-full bg-white px-6 py-2 text-sm font-semibold text-neutral-black"
        >
          Back to event
        </Link>
      </div>
    </div>
  );
}