"use client";

import * as React from "react";
import { MapPin, X } from "lucide-react";

import {
  formatMutualCountLabel,
  MutualAvatarsCompact,
} from "@/components/sisters/mutual-avatars";
import { Avatar } from "@/components/ui/avatar";
import { getAvatarImageSrc } from "@/lib/marketing-images";
import { sisterCoverClassForId } from "@/lib/sisters/cover-gradients";
import type { SisterProfile } from "@/lib/sisters-data";
import { cn } from "@/lib/utils";

type SisterProfileCardProps = {
  sister: SisterProfile;
  /** Hub card layout — tighter cover, bordered location chip (use `showMutuals` to hide mutuals). */
  variant?: "default" | "hub";
  followVariant?: "solid" | "outline";
  showDismiss?: boolean;
  showMutuals?: boolean;
  onDismiss?: () => void;
  onFollowToggle?: () => void;
  followPending?: boolean;
  className?: string;
};

export const SisterProfileCard = React.memo(function SisterProfileCard({
  sister,
  variant = "default",
  followVariant = "solid",
  showDismiss = false,
  showMutuals = true,
  onDismiss,
  onFollowToggle,
  followPending = false,
  className,
}: SisterProfileCardProps) {
  const isHub = variant === "hub";
  const coverClass = sisterCoverClassForId(sister.id);
  const locationLabel =
    sister.city
    ?? sister.location.split("·")[0]?.trim()
    ?? sister.location.split(",")[0]?.trim()
    ?? sister.location;

  return (
    <article
      className={cn(
        "dang-surface min-w-0 overflow-hidden bg-neutral-white",
        className
      )}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden",
          isHub ? "h-[96px]" : "h-[88px]",
        )}
      >
        {sister.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={sister.coverImageUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <div className={cn("h-full w-full", coverClass)} aria-hidden />
        )}
        {showDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-neutral-white/90 text-neutral-placeholder transition-colors hover:text-neutral-dark"
            aria-label="Dismiss suggestion"
          >
            <X className="size-3.5" strokeWidth={2} />
          </button>
        ) : null}
      </div>
      <div
        className={cn(
          "relative px-3 pb-3",
          isHub ? "pt-9" : "pt-10",
        )}
      >
        <Avatar
          initials={sister.initials}
          color={sister.color}
          src={sister.avatarUrl ?? getAvatarImageSrc(sister.id)}
          size="lg"
          className="absolute left-1/2 top-0 size-14 -translate-x-1/2 -translate-y-1/2 ring-[3px] ring-neutral-white"
        />
        <p className="truncate text-center text-sm font-bold leading-tight text-neutral-black">
          {sister.name}
        </p>
        <p className="mt-1 truncate text-center text-xs text-neutral-secondary">
          {sister.role}
        </p>
        {locationLabel ? (
          <div className={cn("flex justify-center", isHub ? "mt-2.5" : "mt-2")}>
            <span
              className={cn(
                "inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
                isHub
                  ? "border border-[#0e0e1414] bg-neutral-white text-primary-500"
                  : "bg-primary-50 text-primary-600",
              )}
            >
              <MapPin
                className="size-3 shrink-0 text-secondary-500"
                strokeWidth={2}
                aria-hidden
              />
              <span className="truncate">{locationLabel}</span>
            </span>
          </div>
        ) : null}
        {showMutuals ? (
          <MutualAvatarsCompact
            count={sister.mutualFriends}
            label={formatMutualCountLabel(sister.mutualFriends)}
            className="mt-2"
          />
        ) : null}
        <FollowButton
          variant={followVariant}
          following={sister.following}
          onClick={onFollowToggle}
          disabled={followPending}
          className={isHub ? (showMutuals ? "mt-3" : "mt-4") : undefined}
        />
      </div>
    </article>
  );
});

function FollowButton({
  variant,
  following,
  onClick,
  disabled,
  className,
}: {
  variant: "solid" | "outline";
  following?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const label = disabled ? "…" : following ? "Following" : "Follow";
  const margin = className ?? "mt-3";

  if (following) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || !onClick}
        className={cn(
          margin,
          "h-9 w-full rounded-full border border-neutral-border bg-neutral-white text-xs font-bold text-neutral-secondary transition-colors hover:bg-neutral-surface disabled:opacity-60",
        )}
      >
        {label}
      </button>
    );
  }
  if (variant === "outline") {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || !onClick}
        className={cn(
          margin,
          "dang-follow-outline h-9 w-full rounded-full bg-transparent text-xs font-bold text-primary-500 transition-colors hover:bg-primary-50 disabled:opacity-60",
        )}
      >
        {label}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || !onClick}
      className={cn(
        margin,
        "h-9 w-full rounded-full bg-primary-500 text-xs font-bold text-white transition-colors hover:bg-primary-600 disabled:opacity-60",
      )}
    >
      {label}
    </button>
  );
}