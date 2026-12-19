"use client";

import * as React from "react";
import Link from "next/link";

import { useUserMutualsPreviewQuery } from "@/app/(app)/profile/api-requests/relationships";
import { MutualAvatars } from "@/components/sisters/mutual-avatars";
import type { ProfileRecord } from "@/lib/profile-data";
import { profileSubpagePath } from "@/lib/profile-data";

type ProfileMutualFriendsAsideProps = {
  profile: ProfileRecord;
  userId: string;
};

export const ProfileMutualFriendsAside = React.memo(
  function ProfileMutualFriendsAside({
    profile,
    userId,
  }: ProfileMutualFriendsAsideProps) {
    const peopleHref = profileSubpagePath(profile, "people", false);
    const mutualSeeAllHref = `${peopleHref}?tab=mutuals`;
    const mutualCount = profile.mutualCount;

    const mutualsPreview = useUserMutualsPreviewQuery(
      userId,
      3,
      mutualCount > 0,
    );
    const previewMutuals = mutualsPreview.data?.items ?? [];

    const mutualLabel = React.useMemo(() => {
      if (mutualCount <= 0) return undefined;
      const names = previewMutuals
        .map((m) => m.name.split(" ")[0])
        .filter(Boolean);
      if (names.length >= 2) {
        const others = Math.max(0, mutualCount - 2);
        if (others > 0) {
          return `${names[0]}, ${names[1]} and ${others} others you both follow`;
        }
        return `${names[0]} and ${names[1]} you both follow`;
      }
      if (names.length === 1) {
        const others = Math.max(0, mutualCount - 1);
        return others > 0
          ? `${names[0]} and ${others} others you both follow`
          : `${names[0]} you both follow`;
      }
      return `${mutualCount} mutual friend${mutualCount === 1 ? "" : "s"}`;
    }, [previewMutuals, mutualCount]);

    return (
      <section className="dang-surface bg-neutral-white p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-neutral-black">Mutual friends</h2>
          {mutualCount > 0 ? (
            <Link
              href={mutualSeeAllHref}
              className="shrink-0 text-sm font-medium text-primary-500 transition-colors hover:text-primary-600"
            >
              See all {mutualCount}
            </Link>
          ) : null}
        </div>
        {mutualCount > 0 ? (
          mutualsPreview.isPending ? (
            <div className="h-8 animate-pulse rounded-lg bg-neutral-surface" />
          ) : (
            <MutualAvatars
              count={mutualCount}
              label={mutualLabel}
              size="sm"
            />
          )
        ) : (
          <p className="text-sm text-neutral-secondary">No mutual friends yet.</p>
        )}
      </section>
    );
  },
);