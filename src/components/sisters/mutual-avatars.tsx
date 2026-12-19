"use client";

import * as React from "react";

import { Avatar } from "@/components/ui/avatar";
import { getAvatarImageSrc } from "@/lib/marketing-images";
import { cn } from "@/lib/utils";

const DEFAULT_STACK = [
  { id: "mutual-a", initials: "A", color: "#C4A484" },
  { id: "mutual-k", initials: "K", color: "#EB7B5E" },
  { id: "mutual-t", initials: "T", color: "#817CE6" },
] as const;

/** Sisters Near You list/cards: "0 mutual", "1 mutual", "5 mutuals". */
export function formatMutualCountLabel(count: number): string {
  if (count === 1) return "1 mutual";
  if (count === 0) return "0 mutual";
  return `${count} mutuals`;
}

type MutualAvatarsProps = {
  count: number;
  label?: string;
  size?: "sm" | "md";
  className?: string;
};

export const MutualAvatars = React.memo(function MutualAvatars({
  count,
  label,
  size = "sm",
  className,
}: MutualAvatarsProps) {
  const avatarSize = size === "sm" ? "size-6 text-[9px]" : "size-7 text-[10px]";
  const text = label ?? formatMutualCountLabel(count);

  const stackCount = Math.max(0, Math.min(count, DEFAULT_STACK.length));

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {stackCount > 0 ? (
        <MutualStack sizeClass={avatarSize} visibleCount={stackCount} />
      ) : null}
      <span className="text-xs text-neutral-secondary">{text}</span>
    </div>
  );
});

export const MutualAvatarsCompact = React.memo(function MutualAvatarsCompact({
  count,
  className,
  label,
}: {
  count: number;
  className?: string;
  /** Defaults to sisters-style "N mutual(s)"; pass custom for profile/feed. */
  label?: string;
}) {
  const text =
    label
    ?? (count === 1
      ? "1 mutual friend"
      : count === 0
        ? "0 mutual"
        : `${count} mutual friends`);

  const stackCount = Math.min(Math.max(count, 0), DEFAULT_STACK.length);

  return (
    <div className={cn("flex items-center justify-center gap-1.5", className)}>
      {count > 0 ? (
        <MutualStack sizeClass="size-5 text-[8px]" visibleCount={stackCount} />
      ) : null}
      <span className="text-[11px] text-neutral-secondary">{text}</span>
    </div>
  );
});

function MutualStack({
  sizeClass,
  visibleCount = DEFAULT_STACK.length,
}: {
  sizeClass: string;
  visibleCount?: number;
}) {
  const items = DEFAULT_STACK.slice(0, Math.max(0, visibleCount));

  return (
    <div className="flex items-center">
      {items.map((a, i) => (
        <Avatar
          key={a.id}
          initials={a.initials}
          color={a.color}
          src={getAvatarImageSrc(a.id)}
          size="sm"
          className={cn(sizeClass, i > 0 && "-ml-2 ring-2 ring-neutral-white")}
        />
      ))}
    </div>
  );
}