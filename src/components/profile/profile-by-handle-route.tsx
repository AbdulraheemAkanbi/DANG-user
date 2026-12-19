"use client";

import * as React from "react";
import { notFound, useRouter } from "next/navigation";

import { useAuthSession } from "@/app/signin/request";
import {
  usePublicProfileQuery,
  useUserByHandleQuery,
} from "@/app/(app)/profile/api-requests/users";
import { ProfileView } from "@/components/profile/profile-view";

export function ProfileByHandleRoute({ handleSlug }: { handleSlug: string }) {
  const router = useRouter();
  const { data: session } = useAuthSession();
  const normalized = handleSlug.replace(/^@/, "").toLowerCase();
  const sessionHandle = session?.profile?.handle
    ?.replace(/^@/, "")
    .toLowerCase();

  React.useEffect(() => {
    if (sessionHandle && sessionHandle === normalized) {
      router.replace("/profile");
    }
  }, [normalized, router, sessionHandle]);

  const { data: hit, isPending: resolving } = useUserByHandleQuery(normalized);
  const { data: profile, isPending: loading, isError } = usePublicProfileQuery(
    hit?.id ?? null,
  );

  if (resolving || loading) {
    return (
      <div className="mx-4 mt-8 h-64 animate-pulse rounded-2xl bg-neutral-surface" />
    );
  }

  if (!hit || isError || !profile) {
    notFound();
  }

  const isSelf = session?.id === profile.id;

  return (
    <ProfileView
      profile={profile}
      isSelf={isSelf}
      viewerUserId={session?.id}
    />
  );
}