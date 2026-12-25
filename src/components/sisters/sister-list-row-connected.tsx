"use client";

import * as React from "react";

import {
  useFollowUserMutation,
  useUnfollowUserMutation,
} from "@/app/(app)/profile/api-requests/users";
import { SisterListRow } from "@/components/sisters/sister-list-row";
import { mutationOnError } from "@/lib/api-error";
import type { SisterProfile } from "@/lib/sisters-data";

type SisterListRowConnectedProps = {
  sister: SisterProfile;
  showFollowAction?: boolean;
  compact?: boolean;
  className?: string;
};

export function SisterListRowConnected({
  sister,
  showFollowAction = true,
  compact = false,
  className,
}: SisterListRowConnectedProps) {
  const followUser = useFollowUserMutation();
  const unfollowUser = useUnfollowUserMutation();
  const [following, setFollowing] = React.useState(sister.following ?? false);

  React.useEffect(() => {
    setFollowing(sister.following ?? false);
  }, [sister.id, sister.following]);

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

  return (
    <SisterListRow
      sister={{ ...sister, following }}
      showFollowAction={showFollowAction}
      onFollowToggle={onFollowToggle}
      followPending={followUser.isPending || unfollowUser.isPending}
      compact={compact}
      className={className}
    />
  );
}