"use client";

import * as React from "react";
import { toast } from "sonner";

import {
  useSpaceMeetingRemindMutation,
  useSpaceMeetingsQuery,
} from "@/app/spaces/api-requests";
import { SpaceUpcomingCard } from "@/components/spaces/space-upcoming-card";
import { handleApiError } from "@/lib/api-error";
import type { SpaceMeeting } from "@/lib/spaces-data";

type SpaceUpcomingMeetingsProps = {
  spaceId: string;
  enabled?: boolean;
};

export const SpaceUpcomingMeetings = React.memo(function SpaceUpcomingMeetings({
  spaceId,
  enabled = true,
}: SpaceUpcomingMeetingsProps) {
  const meetingsQuery = useSpaceMeetingsQuery(spaceId, "upcoming", enabled);
  const remindMutation = useSpaceMeetingRemindMutation(spaceId);

  const meeting = React.useMemo(() => {
    const all = meetingsQuery.data?.meetings ?? [];
    return all.find((m) => m.state === "upcoming") ?? null;
  }, [meetingsQuery.data?.meetings]);

  const handleRemind = React.useCallback(
    async (target: SpaceMeeting) => {
      if (target.remindMe || remindMutation.isPending) return;
      try {
        await remindMutation.mutateAsync(target.eventId);
        toast.success("Reminder set");
        await meetingsQuery.refetch();
      } catch (error) {
        handleApiError(error, { fallback: "Could not set reminder." });
      }
    },
    [meetingsQuery, remindMutation],
  );

  if (!enabled || meetingsQuery.isLoading || meetingsQuery.isError) {
    return null;
  }

  if (!meeting) {
    return null;
  }

  return (
    <SpaceUpcomingCard
      meeting={meeting}
      onRemind={() => void handleRemind(meeting)}
      reminding={remindMutation.isPending}
    />
  );
});