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
  compact?: boolean;
  showFollowAction?: boolean;
  onFollowToggle?: () => void;
  followPending?: boolean;
};

export const SisterListRow = React.memo(function SisterListRow({
  sister,
  className,
  compact = false,
  showFollowAction = true,
  onFollowToggle,
  followPending = false,
}: SisterListRowProps) {
  return (
    <article
      className={cn(
        "dang-surface flex w-full flex-row items-center bg-neutral-white",
        compact
          ? "gap-2.5 px-3 py-2 sm:gap-3 sm:px-3.5 sm:py-2.5"
          : "gap-3 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3",
        className
      )}
    >
      <Avatar
        initials={sister.initials}
        color={sister.color}
        src={sister.avatarUrl ?? getAvatarImageSrc(sister.id)}
        size="lg"
        className={cn(
          "shrink-0 text-base",
          compact ? "size-12 sm:size-14" : "size-14 sm:size-16",
        )}
      />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "font-bold text-neutral-black",
            compact ? "text-sm sm:text-base" : "text-base",
          )}
        >
          {sister.name}
        </p>
        {sister.handle ? (
          <p className="text-xs font-medium text-primary-500 sm:text-sm">
            {sister.handle}
          </p>
        ) : null}
        <p className="mt-px text-xs text-neutral-secondary sm:mt-0.5 sm:text-sm">
          {sister.role}
        </p>
        <p className="text-xs font-medium text-primary-500 sm:text-sm">
          {sister.location}
        </p>
        <MutualAvatars
          count={sister.mutualFriends}
          className={compact ? "mt-1" : "mt-1.5"}
        />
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