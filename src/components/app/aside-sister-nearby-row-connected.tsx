"use client";

import * as React from "react";
import Link from "next/link";

import {
  useFollowUserMutation,
  useUnfollowUserMutation,
} from "@/app/(app)/profile/api-requests/users";
import { Avatar } from "@/components/ui/avatar";
import { mutationOnError } from "@/lib/api-error";
import { getAvatarImageSrc } from "@/lib/marketing-images";
import type { SisterProfile } from "@/lib/sisters-data";
import { sisterProfilePath } from "@/lib/sisters/normalize";
import { cn } from "@/lib/utils";

type AsideSisterNearbyRowConnectedProps = {
  sister: SisterProfile;
};

export function AsideSisterNearbyRowConnected({
  sister,
}: AsideSisterNearbyRowConnectedProps) {
  const followUser = useFollowUserMutation();
  const unfollowUser = useUnfollowUserMutation();
  const [following, setFollowing] = React.useState(sister.following ?? false);

  React.useEffect(() => {
    setFollowing(sister.following ?? false);
  }, [sister.id, sister.following]);

  const followPending = followUser.isPending || unfollowUser.isPending;

  const onFollowToggle = React.useCallback(() => {
    if (following) {
      unfollowUser.mutate(sister.id, {
        onSuccess: () => setFollowing(false),
        onError: mutationOnError("Could not unfollow. Try again."),
      });
      return;
    }
    followUser.mutate(sister.id, {
      onSuccess: () => setFollowing(true),
      onError: mutationOnError("Could not follow. Try again."),
    });
  }, [followUser, following, sister.id, unfollowUser]);

  const locationLine = sister.city ?? sister.location;

  return (
    <li className="flex items-center gap-3">
      <Link
        href={sisterProfilePath(sister)}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        <Avatar
          initials={sister.initials}
          color={sister.color}
          src={sister.avatarUrl ?? getAvatarImageSrc(sister.id)}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-neutral-black">
            {sister.name}
          </p>
          <p className="truncate text-xs font-normal text-neutral-secondary">
            {sister.role}
            {locationLine ? ` • ${locationLine}` : ""}
          </p>
        </div>
      </Link>
      <button
        type="button"
        disabled={followPending}
        onClick={onFollowToggle}
        className={cn(
          "h-8 shrink-0 rounded-full px-3.5 text-xs font-bold transition-colors disabled:opacity-60",
          following
            ? "border border-neutral-border bg-neutral-white text-neutral-secondary hover:bg-neutral-surface"
            : "dang-follow-outline bg-transparent text-primary-500 hover:bg-primary-50",
        )}
      >
        {followPending ? "…" : following ? "Following" : "Follow"}
      </button>
    </li>
  );
}