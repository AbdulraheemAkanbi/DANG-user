"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, CreditCard } from "lucide-react";

import { useUserGroupsInCommonQuery } from "@/app/(app)/profile/api-requests/relationships";
import { ProfileMutualFriendsAside } from "@/components/profile/profile-mutual-friends-aside";
import { AsideSearchPeople } from "@/components/sisters/aside-search-people";
import type { ProfileRecord } from "@/lib/profile-data";
import { profileSubpagePath } from "@/lib/profile-data";
import { profileSpaceAsideMetaLine } from "@/lib/users/relationship-normalize";
import type { ProfileSpaceItem } from "@/types/profile-relationships";

type ProfileAsideProps = {
  profile: ProfileRecord;
  userId: string;
};

export const ProfileAside = React.memo(function ProfileAside({
  profile,
  userId,
}: ProfileAsideProps) {
  const spacesHref = profileSubpagePath(profile, "spaces-in-common", false);
  const cardHref = profileSubpagePath(profile, "business-card", false);

  const groupsQuery = useUserGroupsInCommonQuery(userId);

  const spaces = (groupsQuery.data ?? []).slice(0, 3);
  const spacesSeeAllCount =
    profile.spacesInCommonCount > 0
      ? profile.spacesInCommonCount
      : (groupsQuery.data?.length ?? 0);

  return (
    <aside className="hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto rounded-[20px] bg-neutral-background py-4 xl:flex">
      <AsideSearchPeople />

      {profile.hasBusinessCard ? (
        <Link
          href={cardHref}
          className="dang-surface flex items-center gap-3 bg-gradient-to-br from-primary-500 to-primary-700 p-4 text-white transition-opacity hover:opacity-95"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <CreditCard className="size-5" strokeWidth={1.75} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold">{profile.businessCardTitle}</span>
            <span className="block truncate text-xs text-white/85">
              {profile.businessCardSubtitle}
            </span>
          </span>
          <ChevronRight className="size-4 shrink-0 opacity-90" strokeWidth={2} />
        </Link>
      ) : null}

      <section className="dang-surface bg-neutral-white p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-neutral-black">Spaces in common</h2>
          <Link
            href={spacesHref}
            className="shrink-0 text-sm font-medium text-primary-500 transition-colors hover:text-primary-600"
          >
            See all {spacesSeeAllCount}
          </Link>
        </div>
        {groupsQuery.isPending ? (
          <div className="h-20 animate-pulse rounded-xl bg-neutral-surface" />
        ) : spaces.length === 0 ? (
          <p className="text-sm text-neutral-secondary">No spaces in common yet.</p>
        ) : (
          <ul className="space-y-3">
            {spaces.map((space) => (
              <li key={space.id}>
                <Link
                  href={`/spaces/${space.id}`}
                  className="flex items-center gap-3 rounded-xl transition-colors hover:bg-neutral-surface/80"
                >
                  <span
                    className={`size-12 shrink-0 rounded-xl ${space.coverTone}`}
                  />
                  <SpaceAsideRow space={space} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ProfileMutualFriendsAside profile={profile} userId={userId} />
    </aside>
  );
});

function SpaceAsideRow({ space }: { space: ProfileSpaceItem }) {
  return (
    <div className="min-w-0 flex-1 py-0.5">
      <p className="truncate text-sm font-bold text-neutral-black">{space.name}</p>
      <p className="truncate text-xs text-neutral-secondary">
        {profileSpaceAsideMetaLine(space)}
      </p>
    </div>
  );
}