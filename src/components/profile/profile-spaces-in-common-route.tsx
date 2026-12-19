"use client";

import * as React from "react";
import { notFound, useRouter } from "next/navigation";

import { useAuthSession } from "@/app/signin/request";
import {
  usePublicProfileQuery,
  useUserByHandleQuery,
} from "@/app/(app)/profile/api-requests/users";
import { ProfileSpacesInCommonView } from "@/components/profile/profile-spaces-in-common-view";
import { authUserToProfileRecord } from "@/lib/users/normalize";

type ProfileSpacesInCommonRouteProps = {
  handleSlug?: string;
};

export function ProfileSpacesInCommonRoute({
  handleSlug,
}: ProfileSpacesInCommonRouteProps) {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = useAuthSession();
  const isSelfRoute = !handleSlug;
  const normalized = handleSlug?.replace(/^@/, "").trim().toLowerCase() ?? "";
  const sessionHandle = session?.profile?.handle
    ?.replace(/^@/, "")
    .toLowerCase();

  const { data: hit, isPending: resolving } = useUserByHandleQuery(
    isSelfRoute ? null : normalized,
  );
  const otherUserId = hit?.id ?? null;
  const { data: otherProfile, isPending: loading, isError } =
    usePublicProfileQuery(isSelfRoute ? null : otherUserId);

  React.useEffect(() => {
    if (!isSelfRoute && sessionHandle && sessionHandle === normalized) {
      router.replace("/profile/spaces-in-common");
    }
  }, [isSelfRoute, normalized, router, sessionHandle]);

  if (isSelfRoute) {
    if (sessionLoading) {
      return (
        <div className="mx-4 mt-8 h-48 animate-pulse rounded-2xl bg-neutral-surface" />
      );
    }
    if (!session) notFound();
    const profile = authUserToProfileRecord(session);
    return (
      <ProfileSpacesInCommonView
        profile={profile}
        isSelf
        userId={session.id}
      />
    );
  }

  if (resolving || loading) {
    return (
      <div className="mx-4 mt-8 h-48 animate-pulse rounded-2xl bg-neutral-surface" />
    );
  }

  if (!hit || isError || !otherProfile) {
    notFound();
  }

  return (
    <ProfileSpacesInCommonView
      profile={otherProfile}
      isSelf={session?.id === otherProfile.id}
      userId={otherProfile.id}
    />
  );
}