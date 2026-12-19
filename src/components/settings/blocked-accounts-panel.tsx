"use client";

import * as React from "react";
import Link from "next/link";
import { Check, UserX } from "lucide-react";

import {
  useBlockedUsersQuery,
  useUnblockUserMutation,
} from "@/app/(app)/profile/api-requests/safety";
import {
  ProfileMemberActionModal,
  type ProfileMemberActionSubject,
} from "@/components/profile/profile-member-action-modal";
import { Avatar } from "@/components/ui/avatar";
import { connectionUserToSisterProfile } from "@/lib/users/normalize";
import { mutationOnError } from "@/lib/api-error";
import type { NormalizedConnectionUser } from "@/types/users";

export function BlockedAccountsPanel() {
  const blockedQuery = useBlockedUsersQuery();
  const unblockUser = useUnblockUserMutation();
  const [pendingUser, setPendingUser] =
    React.useState<ProfileMemberActionSubject | null>(null);
  const [unblockOpen, setUnblockOpen] = React.useState(false);

  const items = blockedQuery.data ?? [];

  const onUnblockConfirm = React.useCallback(() => {
    if (!pendingUser) return;
    unblockUser.mutate(pendingUser.id, {
      onSuccess: () => {
        setUnblockOpen(false);
        setPendingUser(null);
      },
      onError: mutationOnError("Could not unblock. Try again."),
    });
  }, [pendingUser, unblockUser]);

  return (
    <>
      <h2 className="text-lg font-bold">Blocked Accounts</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        People you&apos;ve blocked won&apos;t be able to see your posts or message
        you.
      </p>

      {blockedQuery.isLoading ? (
        <p className="mt-6 text-sm text-neutral-secondary">Loading…</p>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-neutral-border bg-neutral-surface/50 px-6 py-12 text-center">
          <UserX className="mx-auto size-10 text-neutral-placeholder" />
          <p className="mt-3 font-semibold">No blocked accounts</p>
          <p className="text-sm text-neutral-secondary">
            You haven&apos;t blocked anyone yet.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((user) => (
            <BlockedAccountRow
              key={user.id}
              user={user}
              onUnblock={() => {
                setPendingUser(connectionToSubject(user));
                setUnblockOpen(true);
              }}
              unblockPending={
                unblockUser.isPending && pendingUser?.id === user.id
              }
            />
          ))}
        </ul>
      )}

      <div className="mt-6 rounded-xl bg-neutral-surface px-4 py-3 text-sm">
        <p className="font-semibold">How blocking works</p>
        <ul className="mt-2 space-y-1.5 text-neutral-secondary">
          {[
            "They won't be notified that you blocked them.",
            "They can't view your profile, posts or business card.",
            "They can't message you or invite you to circles.",
          ].map((line) => (
            <li key={line} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              {line}
            </li>
          ))}
        </ul>
      </div>

      <ProfileMemberActionModal
        subject={pendingUser}
        action="unblock"
        open={unblockOpen}
        onOpenChange={(open) => {
          setUnblockOpen(open);
          if (!open) setPendingUser(null);
        }}
        onConfirm={onUnblockConfirm}
        pending={unblockUser.isPending}
      />
    </>
  );
}

function connectionToSubject(
  user: NormalizedConnectionUser
): ProfileMemberActionSubject {
  return {
    id: user.id,
    name: user.name,
    initials: user.initials,
    color: user.color,
    handle: user.handle,
  };
}

function BlockedAccountRow({
  user,
  onUnblock,
  unblockPending,
}: {
  user: NormalizedConnectionUser;
  onUnblock: () => void;
  unblockPending: boolean;
}) {
  const sister = connectionUserToSisterProfile(user);
  const profileHref = `/profile/${user.handleSlug}`;

  return (
    <li className="dang-surface flex flex-col gap-4 bg-neutral-white p-4 sm:flex-row sm:items-center">
      <Link href={profileHref} className="flex min-w-0 flex-1 items-center gap-4">
        <Avatar
          initials={sister.initials}
          color={sister.color}
          size="lg"
          className="size-14 shrink-0 text-base sm:size-16"
        />
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold text-neutral-black">{sister.name}</p>
          <p className="text-sm font-medium text-primary-500">{sister.handle}</p>
          <p className="mt-0.5 text-sm text-neutral-secondary">{sister.role}</p>
        </div>
      </Link>
      <button
        type="button"
        onClick={onUnblock}
        disabled={unblockPending}
        className="h-10 shrink-0 rounded-full border border-neutral-border bg-neutral-white px-6 text-sm font-bold text-neutral-dark transition-colors hover:bg-neutral-surface disabled:opacity-60 sm:self-center"
      >
        {unblockPending ? "…" : "Unblock"}
      </button>
    </li>
  );
}