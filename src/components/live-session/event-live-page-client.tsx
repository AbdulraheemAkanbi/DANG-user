"use client";

import * as React from "react";

import {
  useEndEventLiveRoomMutation,
  useEventDetailQuery,
  useEventJoinTokenMutation,
} from "@/app/events/api-requests";
import { LiveSessionExperience } from "@/components/live-session/live-session-experience";
import { eventDetailPath } from "@/lib/events/normalize";
import { buildLiveSessionMeta } from "@/lib/live-session/types";
import { eventLivePath } from "@/lib/live-session/paths";

export function EventLivePageClient({ eventId }: { eventId: string }) {
  const detailQuery = useEventDetailQuery(eventId);
  const event = detailQuery.data?.event;
  const joinMutation = useEventJoinTokenMutation(eventId);
  const endMutation = useEndEventLiveRoomMutation(eventId);

  const fetchJoinCredentials = React.useCallback(
    () => joinMutation.mutateAsync(),
    [joinMutation],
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

  return (
    <LiveSessionExperience
      backHref={eventDetailPath({ id: eventId })}
      backLabel="Back to event"
      session={session}
      liveBasePath={liveBasePath}
      eventId={eventId}
      roomKind="event"
      hasLiveRoom={Boolean(event?.hasLiveRoom)}
      startsAtIso={event?.startsAt}
      fetchJoinCredentials={fetchJoinCredentials}
      onHostEndRoom={onHostEndRoom}
      authorName={event?.host ?? "You"}
    />
  );
}