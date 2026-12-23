"use client";

import * as React from "react";
import { Trophy } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import type { LeaderboardEntry } from "@/lib/challenges-data";
import { cn } from "@/lib/utils";

export type LeaderboardRowVariant =
  | "default"
  | "you"
  | "gold"
  | "silver"
  | "bronze"
  | "compact";

type LeaderboardRowProps = {
  entry: LeaderboardEntry;
  variant?: LeaderboardRowVariant;
  showTrophy?: boolean;
  showRankBadge?: boolean;
  className?: string;
};

export const LeaderboardRow = React.memo(function LeaderboardRow({
  entry,
  variant: variantProp,
  showTrophy,
  showRankBadge,
  className,
}: LeaderboardRowProps) {
  const isCompact = variantProp === "compact";
  const resolved: LeaderboardRowVariant = isCompact
    ? "compact"
    : variantProp ??
      (entry.isYou
        ? "you"
        : entry.rank === 1
          ? "gold"
          : entry.rank === 2
            ? "silver"
            : entry.rank === 3
              ? "bronze"
              : "default");

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 sm:px-4 sm:py-3",
        resolved === "you" && "bg-primary-50",
        resolved === "gold" && "bg-amber-50/80",
        resolved === "silver" && "bg-neutral-surface",
        resolved === "bronze" && "bg-orange-50/60",
        resolved === "default" && "border border-neutral-border/80 bg-neutral-white",
        resolved === "compact" && "border-0 bg-transparent py-2",
        className
      )}
    >
      <span
        className={cn(
          "w-6 shrink-0 text-center text-sm font-bold tabular-nums",
          entry.isYou || resolved === "you"
            ? "text-primary-600"
            : "text-neutral-secondary"
        )}
      >
        {entry.rank}
      </span>
      <Avatar
        initials={entry.initials}
        color={entry.color}
        size="sm"
        className="size-9"
        src={entry.avatarUrl}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-neutral-black">
          {entry.name}
        </p>
        <p className="truncate text-xs text-neutral-secondary">
          {entry.pointsLabel}
        </p>
      </div>
      {showTrophy && entry.rank === 1 ? (
        <Trophy className="size-4 shrink-0 text-amber-500" />
      ) : null}
      {showRankBadge && entry.rank <= 3 ? (
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white",
            entry.rank === 1 && "bg-amber-500",
            entry.rank === 2 && "bg-neutral-400",
            entry.rank === 3 && "bg-amber-700"
          )}
        >
          {entry.rank}
        </span>
      ) : entry.ordinal ? (
        <span className="shrink-0 text-xs text-neutral-placeholder">
          {entry.ordinal}
        </span>
      ) : null}
    </div>
  );
});