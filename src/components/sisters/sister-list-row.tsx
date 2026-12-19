"use client";

import * as React from "react";

import { MutualAvatars } from "@/components/sisters/mutual-avatars";
import { Avatar } from "@/components/ui/avatar";
import { getAvatarImageSrc } from "@/lib/marketing-images";
import type { SisterProfile } from "@/lib/sisters-data";
import { cn } from "@/lib/utils";

type SisterListRowProps = {
  sister: SisterProfile;
  className?: string;
  showFollowAction?: boolean;
  onFollowToggle?: () => void;
  followPending?: boolean;
};

export const SisterListRow = React.memo(function SisterListRow({
  sister,
  className,
  showFollowAction = true,
  onFollowToggle,
  followPending = false,
}: SisterListRowProps) {
  return (
    <article
      className={cn(
        "dang-surface flex flex-col gap-4 bg-neutral-white p-4 sm:flex-row sm:items-center",
        className
      )}
    >
      <Avatar
        initials={sister.initials}
        color={sister.color}
        src={sister.avatarUrl ?? getAvatarImageSrc(sister.id)}
        size="lg"
        className="size-14 shrink-0 text-base sm:size-16"
      />
      <div className="min-w-0 flex-1">
        <p className="text-base font-bold text-neutral-black">{sister.name}</p>
        {sister.handle ? (
          <p className="text-sm font-medium text-primary-500">{sister.handle}</p>
        ) : null}
        <p className="mt-0.5 text-sm text-neutral-secondary">{sister.role}</p>
        <p className="text-sm font-medium text-primary-500">{sister.location}</p>
        <MutualAvatars count={sister.mutualFriends} className="mt-2" />
      </div>
      {showFollowAction ? (
        <RowFollowButton
          following={sister.following}
          onClick={onFollowToggle}
          disabled={followPending}
        />
      ) : null}
    </article>
  );
});

function RowFollowButton({
  following,
  onClick,
  disabled,
}: {
  following?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}) {
  if (following) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="h-10 shrink-0 rounded-full border border-neutral-border bg-neutral-white px-6 text-sm font-bold text-neutral-secondary transition-colors hover:bg-neutral-surface disabled:opacity-60 sm:self-center"
      >
        {disabled ? "…" : "Following"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="dang-follow-outline h-10 shrink-0 rounded-full bg-transparent px-6 text-sm font-bold text-primary-500 transition-colors hover:bg-primary-50 disabled:opacity-60 sm:self-center"
    >
      {disabled ? "…" : "Follow"}
    </button>
  );
}