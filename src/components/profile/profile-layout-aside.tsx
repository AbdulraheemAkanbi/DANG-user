"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import {
  usePublicProfileQuery,
  useUserByHandleQuery,
} from "@/app/(app)/profile/api-requests/users";
import { AsideSearchPeople } from "@/components/sisters/aside-search-people";
import { ProfileAside } from "@/components/profile/profile-aside";
import { ProfileAsideSelf } from "@/components/profile/profile-aside-self";
import { ProfileBusinessCardAsidePanel } from "@/components/profile/business-card-aside-panel";
import { isProfileSelfHubPath } from "@/lib/profile/profile-routes-layout";

const SELF_SUBPAGES = new Set(["people", "spaces-in-common", "business-card"]);

function handleSlugFromPath(pathname: string): string | null {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] !== "profile" || parts.length < 2) return null;
  const segment = parts[1]!;
  if (SELF_SUBPAGES.has(segment)) return null;
  return segment.replace(/^@/, "").toLowerCase();
}

function ProfileAsideForMember({ handleSlug }: { handleSlug: string }) {
  const { data: hit, isPending: resolving } = useUserByHandleQuery(handleSlug);
  const { data: profile, isPending: loading } = usePublicProfileQuery(
    hit?.id ?? null,
  );

  if (resolving || loading) {
    return (
      <aside className="hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto rounded-[20px] bg-neutral-background py-4 xl:flex">
        <AsideSearchPeople />
        <div className="mx-4 h-40 animate-pulse rounded-2xl bg-neutral-surface" />
      </aside>
    );
  }

  if (!hit || !profile) {
    return (
      <aside className="hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto rounded-[20px] bg-neutral-background py-4 xl:flex">
        <AsideSearchPeople />
      </aside>
    );
  }

  return <ProfileAside profile={profile} userId={profile.id} />;
}

export const ProfileLayoutAside = React.memo(function ProfileLayoutAside({
  journeyMode = false,
}: {
  journeyMode?: boolean;
}) {
  const pathname = usePathname();
  const handleSlug = journeyMode ? null : handleSlugFromPath(pathname);

  /** My business flow (hub, new, edit, archives) — no profile quick-actions rail. */
  if (
    pathname.includes("/profile/business-card")
    && isProfileSelfHubPath(pathname)
  ) {
    return null;
  }

  if (
    pathname.includes("/business-card")
    && !isProfileSelfHubPath(pathname)
  ) {
    return (
      <aside className="hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto rounded-[20px] bg-neutral-background py-4 xl:flex">
        <AsideSearchPeople />
        <ProfileBusinessCardAsidePanel />
      </aside>
    );
  }

  if (!handleSlug) {
    return <ProfileAsideSelf />;
  }

  return <ProfileAsideForMember handleSlug={handleSlug} />;
});