"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

import {
  useUserGroupsInCommonQuery,
  useUserMemberSpacesQuery,
} from "@/app/(app)/profile/api-requests/relationships";
import { SisterPageHeader } from "@/components/sisters/sister-page-header";
import type { ProfileRecord } from "@/lib/profile-data";
import { profileHref } from "@/lib/profile-data";
import { profileSpaceAsideMetaLine } from "@/lib/users/relationship-normalize";
import type { ProfileSpaceItem } from "@/types/profile-relationships";

type ProfileSpacesInCommonViewProps = {
  profile: ProfileRecord;
  isSelf: boolean;
  userId: string;
};

export function ProfileSpacesInCommonView({
  profile,
  isSelf,
  userId,
}: ProfileSpacesInCommonViewProps) {
  const firstName = profile.name.split(" ")[0];

  const groupsInCommonQuery = useUserGroupsInCommonQuery(userId, !isSelf);
  const memberSpacesQuery = useUserMemberSpacesQuery(userId, true);

  const commonSpaces = groupsInCommonQuery.data ?? [];
  const openSpaces = memberSpacesQuery.data ?? [];

  const primaryList = isSelf ? openSpaces : commonSpaces;
  const primaryPending = isSelf
    ? memberSpacesQuery.isPending
    : groupsInCommonQuery.isPending;

  const subtitle = React.useMemo(() => {
    if (primaryPending) return "Loading…";
    if (isSelf) {
      const n = primaryList.length;
      return n > 0 ? `You are in ${n} space${n === 1 ? "" : "s"}` : "You are not in any spaces yet.";
    }
    const count = profile.spacesInCommonCount || commonSpaces.length;
    return `You and ${firstName} are both in ${count} space${count === 1 ? "" : "s"}`;
  }, [
    commonSpaces.length,
    firstName,
    isSelf,
    primaryList.length,
    primaryPending,
    profile.spacesInCommonCount,
  ]);

  return (
    <div className="min-h-full w-full bg-neutral-background pb-8">
      <SisterPageHeader
        title={isSelf ? "Spaces you're in" : "Spaces in common"}
        subtitle={subtitle}
        backHref={profileHref(profile, isSelf)}
        trailing={
          <button
            type="button"
            className="inline-flex h-9 items-center gap-1 rounded-full border border-neutral-border bg-neutral-white px-3 text-sm font-medium text-neutral-dark"
          >
            Closest first
            <ChevronDown className="size-4" strokeWidth={2} />
          </button>
        }
      />

      <div className="mt-6 space-y-3 px-1">
        {primaryPending ? (
          [0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl bg-neutral-surface"
            />
          ))
        ) : primaryList.length === 0 ? (
          <p className="text-sm text-neutral-secondary">
            {isSelf
              ? "Join a Space from the directory to show up here."
              : "No spaces in common yet."}
          </p>
        ) : (
          primaryList.map((space) => (
            <SpaceRow key={space.id} space={space} />
          ))
        )}
      </div>

      {!isSelf && !memberSpacesQuery.isPending && openSpaces.length > 0 ? (
        <section className="mt-10 px-1">
          <h2 className="text-sm font-bold text-neutral-black">
            Spaces {firstName} is in
          </h2>
          <p className="mt-1 text-sm text-neutral-secondary">
            Open spaces you could join.
          </p>
          <ul className="mt-4 space-y-3">
            {openSpaces.map((space) => (
              <SpaceRow key={`open-${space.id}`} space={space} actionLabel="View" />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function SpaceRow({
  space,
  actionLabel = "Open",
}: {
  space: ProfileSpaceItem;
  actionLabel?: string;
}) {
  return (
    <article className="dang-surface flex flex-col gap-4 bg-neutral-white p-4 sm:flex-row sm:items-center">
      <Link
        href={`/spaces/${space.id}`}
        className={`block size-24 shrink-0 rounded-xl sm:size-28 ${space.coverTone}`}
      />
      <div className="min-w-0 flex-1">
        <Link
          href={`/spaces/${space.id}`}
          className="text-base font-bold text-neutral-black hover:underline"
        >
          {space.name}
        </Link>
        <p className="text-sm text-neutral-secondary">
          {profileSpaceAsideMetaLine(space).replace(" • ", " · ")}
          {space.kind ? ` · ${space.kind}` : ""}
        </p>
      </div>
      <Link
        href={`/spaces/${space.id}`}
        className="dang-follow-outline h-10 shrink-0 rounded-full px-6 text-sm font-bold leading-10 text-primary-500 sm:self-center"
      >
        {actionLabel}
      </Link>
    </article>
  );
}
