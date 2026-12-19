"use client";

import { useAuthSession } from "@/app/signin/request";
import { ProfileView } from "@/components/profile/profile-view";
import { authUserToProfileRecord } from "@/lib/users/normalize";

export function ProfileSelfRoute() {
  const { data: user, isPending, isError } = useAuthSession();

  if (isPending) {
    return (
      <div className="mx-4 mt-8 h-64 animate-pulse rounded-2xl bg-neutral-surface" />
    );
  }

  if (isError || !user) {
    return (
      <div className="mx-4 mt-8 rounded-2xl border border-neutral-border bg-neutral-white p-6 text-sm text-neutral-secondary">
        Could not load your profile. Try signing in again.
      </div>
    );
  }

  const profile = authUserToProfileRecord(user);

  return <ProfileView profile={profile} isSelf viewerUserId={user.id} showHubChrome />;
}