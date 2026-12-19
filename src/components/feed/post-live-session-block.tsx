"use client";

import * as React from "react";
import { toast } from "sonner";

import { useSpaceMeetingJoinMutation } from "@/app/spaces/api-requests";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { handleApiError } from "@/lib/api-error";
import type { PostLive } from "@/lib/dummy-data";
import { cn } from "@/lib/utils";

const AVATAR_PREVIEW_MAX = 3;

type PostLiveSessionBlockProps = {
  live: PostLive;
  spaceId: string;
  variant?: "promo" | "embedded";
  className?: string;
  onJoinSuccess?: () => void;
};

export const PostLiveSessionBlock = React.memo(function PostLiveSessionBlock({
  live,
  spaceId,
  variant = "promo",
  className,
  onJoinSuccess,
}: PostLiveSessionBlockProps) {
  const joinMutation = useSpaceMeetingJoinMutation(spaceId);

  const joinedCount =
    live.joinedCount > 0 ? live.joinedCount : live.joinedMembers.length;
  const avatars = live.joinedMembers.slice(0, AVATAR_PREVIEW_MAX);

  const handleJoin = React.useCallback(async () => {
    if (!live.canJoin || joinMutation.isPending) return;
    try {
      await joinMutation.mutateAsync(live.eventId);
      toast.success("Joined live session");
      onJoinSuccess?.();
    } catch (error) {
      handleApiError(error, { fallback: "Could not join live session." });
    }
  }, [joinMutation, live.canJoin, live.eventId, onJoinSuccess]);

  const isPromo = variant === "promo";

  return (
    <div
      className={cn(
        isPromo
          ? "overflow-hidden rounded-2xl bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#6D28D9] px-4 py-4 text-white"
          : "mt-3 overflow-hidden rounded-2xl bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#6D28D9] px-4 py-4 text-white",
        className,
      )}
    >
      {live.isLive ? (
        <span className="inline-flex items-center gap-1 rounded-md bg-error px-2 py-0.5 text-[10px] font-bold uppercase">
          <span className="size-1.5 rounded-full bg-white" />
          Live
        </span>
      ) : null}
      <h3
        className={cn(
          "font-bold leading-snug",
          isPromo ? "mt-2 text-base" : "mt-2 text-sm",
        )}
      >
        {live.title}
      </h3>
      <p className={cn("text-white/85", isPromo ? "mt-1 text-sm" : "mt-1 text-xs")}>
        Hosted by {live.hostName}
      </p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {avatars.length > 0 ? (
            <div className="flex -space-x-2">
              {avatars.map((member) => (
                <Avatar
                  key={member.id}
                  initials={member.initials}
                  color={member.color}
                  src={member.avatarUrl}
                  size="sm"
                  className="size-6 text-[10px] ring-2 ring-primary-600"
                />
              ))}
            </div>
          ) : null}
          {joinedCount > 0 ? (
            <span className="text-xs text-white/80">
              {joinedCount.toLocaleString()} listening
            </span>
          ) : null}
        </div>
        {live.canJoin ? (
          <Button
            size="sm"
            type="button"
            disabled={joinMutation.isPending}
            className="h-8 shrink-0 rounded-full bg-white px-4 text-xs font-semibold text-primary-700 hover:bg-neutral-surface"
            onClick={() => void handleJoin()}
            data-no-card-nav
          >
            {joinMutation.isPending ? "…" : "Join Live"}
          </Button>
        ) : null}
      </div>
    </div>
  );
});