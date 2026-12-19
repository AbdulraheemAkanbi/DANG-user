"use client";

import * as React from "react";

import {
  useFollowUserMutation,
  useUnfollowUserMutation,
} from "@/app/(app)/profile/api-requests/users";
import { SisterProfileCard } from "@/components/sisters/sister-profile-card";
import { mutationOnError } from "@/lib/api-error";
import type { SisterProfile } from "@/lib/sisters-data";

type SisterProfileCardConnectedProps = Omit<
  React.ComponentProps<typeof SisterProfileCard>,
  "onFollowToggle" | "followPending" | "sister"
> & {
  sister: SisterProfile;
};

export function SisterProfileCardConnected({
  sister,
  ...cardProps
}: SisterProfileCardConnectedProps) {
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
    <SisterProfileCard
      {...cardProps}
      sister={{ ...sister, following }}
      onFollowToggle={onFollowToggle}
      followPending={followUser.isPending || unfollowUser.isPending}
    />
  );
}