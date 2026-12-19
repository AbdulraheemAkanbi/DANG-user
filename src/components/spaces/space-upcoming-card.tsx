"use client";

import * as React from "react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { SpaceMeeting } from "@/lib/spaces-data";
import { cn } from "@/lib/utils";

const AVATAR_PREVIEW_MAX = 3;

type SpaceUpcomingCardProps = {
  meeting: SpaceMeeting;
  onRemind: () => void;
  reminding?: boolean;
  className?: string;
};

export const SpaceUpcomingCard = React.memo(function SpaceUpcomingCard({
  meeting,
  onRemind,
  reminding = false,
  className,
}: SpaceUpcomingCardProps) {
  const interestedCount =
    meeting.interestedCount > 0
      ? meeting.interestedCount
      : meeting.interestedMembers.length;

  const avatars = meeting.interestedMembers.slice(0, AVATAR_PREVIEW_MAX);

  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl border border-primary-100 bg-primary-50 px-4 py-4",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span className="text-[10px] font-bold uppercase tracking-wide text-primary-600">
            Upcoming
          </span>
          <h3 className="mt-1 text-sm font-bold text-neutral-black">
            {meeting.title}
          </h3>
          <p className="mt-0.5 text-xs text-neutral-secondary">
            Hosted by {meeting.hostName}
          </p>
          {meeting.scheduleLabel ? (
            <p className="mt-1 text-xs text-neutral-placeholder">
              {meeting.scheduleLabel}
            </p>
          ) : null}
          {(avatars.length > 0 || interestedCount > 0) && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {avatars.length > 0 ? (
                <div className="flex -space-x-2">
                  {avatars.map((member) => (
                    <Avatar
                      key={member.id}
                      initials={member.initials}
                      color={member.color}
                      src={member.avatarUrl}
                      size="sm"
                      className="size-6 text-[10px] ring-2 ring-primary-50"
                    />
                  ))}
                </div>
              ) : null}
              {interestedCount > 0 ? (
                <span className="text-[11px] text-neutral-secondary">
                  {interestedCount.toLocaleString()} Interested
                </span>
              ) : null}
            </div>
          )}
        </div>
        {!meeting.remindMe ? (
          <Button
            variant="brand"
            size="sm"
            className="h-8 shrink-0 rounded-full px-4 text-xs"
            type="button"
            disabled={reminding}
            onClick={onRemind}
          >
            {reminding ? "…" : "Remind Me"}
          </Button>
        ) : null}
      </div>
    </article>
  );
});