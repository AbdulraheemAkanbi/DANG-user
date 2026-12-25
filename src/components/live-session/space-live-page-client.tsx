"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useEventDetailQuery } from "@/app/events/api-requests";
import {
  useEndSpaceLiveRoomMutation,
  useSpaceDetailQuery,
  useSpaceMeetingJoinMutation,
} from "@/app/spaces/api-requests";
import { LiveSessionExperience } from "@/components/live-session/live-session-experience";
import { spaceDetailPath } from "@/lib/spaces/normalize";
import { buildLiveSessionMeta } from "@/lib/live-session/types";
import { spaceLivePath } from "@/lib/live-session/paths";

export function SpaceLivePageClient({
  spaceId,
  meetingEventId,
}: {
  spaceId: string;
  meetingEventId: string;
}) {
  const spaceQuery = useSpaceDetailQuery(spaceId);
  const space = spaceQuery.data;
  const meetingQuery = useEventDetailQuery(meetingEventId);
  const meeting = meetingQuery.data?.event;

  const joinMutation = useSpaceMeetingJoinMutation(spaceId);
  const endMutation = useEndSpaceLiveRoomMutation(spaceId, meetingEventId);

  const joinMutationRef = React.useRef(joinMutation);
  joinMutationRef.current = joinMutation;
  const fetchJoinCredentials = React.useCallback(
    () => joinMutationRef.current.mutateAsync(meetingEventId),
    [meetingEventId],
  );

  const onHostEndRoom = React.useCallback(
    () => endMutation.mutateAsync(),
    [endMutation],
  );

  const liveBasePath = spaceLivePath(spaceId, meetingEventId);
  const router = useRouter();
  const searchParams = useSearchParams();

  React.useEffect(() => {
    if (searchParams.get("phase") === "waiting") {
      router.replace(
        spaceLivePath(spaceId, meetingEventId, { phase: "live" }),
      );
    }
  }, [meetingEventId, router, searchParams, spaceId]);

  const hasLiveRoom = meetingQuery.isPending
    ? true
    : Boolean(meeting?.hasLiveRoom ?? true);

  return (
    <LiveSessionExperience
      backHref={space ? spaceDetailPath(space) : `/spaces/${spaceId}`}
      backLabel="Back to Space"
      session={buildLiveSessionMeta({
        title: meeting?.title ?? space?.name,
        subtitle: meeting?.title ?? space?.name,
        hostName: meeting?.organizer,
        categoryLabel: space?.category,
        scheduleLabel: meeting
          ? `${meeting.date} · ${meeting.time}`
          : undefined,
      })}
      liveBasePath={liveBasePath}
      eventId={meetingEventId}
      spaceId={spaceId}
      roomKind="space"
      hasLiveRoom={hasLiveRoom}
      startsAtIso={meeting?.startsAt}
      fetchJoinCredentials={fetchJoinCredentials}
      onHostEndRoom={onHostEndRoom}
      authorName={meeting?.host ?? "You"}
    />
  );
}