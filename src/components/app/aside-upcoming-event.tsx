"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

import { useHomeUpcomingMeetingQuery } from "@/app/(app)/home/api-requests/upcoming-meeting";
import {
  useSpaceMeetingRemindMutation,
} from "@/app/spaces/api-requests";
import { MarketingThumbnail } from "@/components/ui/marketing-thumbnail";
import { Avatar } from "@/components/ui/avatar";
import { formatMeetingDayBadge } from "@/lib/spaces/normalize";
import { handleApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { HOME_UPCOMING_MEETING } from "@/constant/api-constant";
import type { SpaceMeeting } from "@/lib/spaces-data";
import { useQueryClient } from "@tanstack/react-query";

const AVATAR_PREVIEW_MAX = 3;

function AsideUpcomingEventInner({
  spaceId,
  spaceName,
  spaceImageUrl,
  meeting,
}: {
  spaceId: string;
  spaceName: string;
  spaceImageUrl?: string;
  meeting: SpaceMeeting;
}) {
  const queryClient = useQueryClient();
  const remindMutation = useSpaceMeetingRemindMutation(spaceId);
  const [remindHidden, setRemindHidden] = React.useState(meeting.remindMe);

  React.useEffect(() => {
    setRemindHidden(meeting.remindMe);
  }, [meeting.eventId, meeting.remindMe]);

  const dayBadge =
    (meeting.startsAt ? formatMeetingDayBadge(meeting.startsAt) : "") ||
    meeting.scheduleLabel.split("•")[0]?.trim() ||
    "Upcoming";

  const scheduleLine =
    meeting.scheduleLabel.includes("•")
      ? meeting.scheduleLabel
      : [meeting.scheduleLabel, "Virtual"].filter(Boolean).join(" • ");

  const interestedCount =
    meeting.interestedCount > 0
      ? meeting.interestedCount
      : meeting.interestedMembers.length;

  const avatars = meeting.interestedMembers.slice(0, AVATAR_PREVIEW_MAX);

  const onRemind = React.useCallback(async () => {
    if (remindHidden || remindMutation.isPending) return;
    try {
      await remindMutation.mutateAsync(meeting.eventId);
      setRemindHidden(true);
      toast.success("Reminder set");
      await queryClient.invalidateQueries({ queryKey: [HOME_UPCOMING_MEETING] });
    } catch (error) {
      handleApiError(error, { fallback: "Could not set reminder." });
    }
  }, [meeting.eventId, remindHidden, remindMutation, queryClient]);

  return (
    <section className="dang-surface flex w-full flex-col overflow-hidden bg-neutral-white">
      <div className="relative h-[148px] shrink-0">
        {spaceImageUrl ? (
          <Image
            src={spaceImageUrl}
            alt=""
            fill
            className="object-cover"
            sizes="372px"
          />
        ) : (
          <MarketingThumbnail
            seed={`aside-meeting-${spaceId}`}
            className="h-full w-full"
            sizes="372px"
          />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-[#5C4334]/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
          {dayBadge}
        </span>
      </div>

      <div className="flex flex-col gap-4 p-4 pt-3">
        <div>
          <p className="text-[11px] font-semibold text-primary-600">{spaceName}</p>
          <h2 className="mt-1 text-sm font-bold leading-snug text-neutral-black">
            {meeting.title}
          </h2>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-neutral-secondary">
            <Clock className="size-3.5 shrink-0" strokeWidth={1.75} />
            {scheduleLine}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center">
            {avatars.length > 0 ? (
              avatars.map((member, i) => (
                <Avatar
                  key={member.id}
                  initials={member.initials}
                  color={member.color}
                  src={member.avatarUrl}
                  size="sm"
                  className={cn(
                    "size-8 text-xs ring-2 ring-neutral-white",
                    i > 0 && "-ml-2.5",
                  )}
                />
              ))
            ) : interestedCount > 0 ? (
              <span className="text-[11px] text-neutral-secondary">
                {interestedCount.toLocaleString()} interested
              </span>
            ) : null}
          </div>
          {!remindHidden ? (
            <button
              type="button"
              disabled={remindMutation.isPending}
              onClick={() => void onRemind()}
              className="h-9 shrink-0 rounded-full bg-primary-500 px-5 text-xs font-bold text-white shadow-[0_4px_12px_rgba(102,96,224,0.35)] transition-colors hover:bg-primary-600 disabled:opacity-60"
            >
              {remindMutation.isPending ? "…" : "Remind me"}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export const AsideUpcomingEvent = React.memo(function AsideUpcomingEvent() {
  const upcomingQuery = useHomeUpcomingMeetingQuery();

  if (upcomingQuery.isPending || upcomingQuery.isError || !upcomingQuery.data) {
    return null;
  }

  const { spaceId, spaceName, spaceImageUrl, meeting } = upcomingQuery.data;

  return (
    <AsideUpcomingEventInner
      spaceId={spaceId}
      spaceName={spaceName}
      spaceImageUrl={spaceImageUrl}
      meeting={meeting}
    />
  );
});