"use client";

import * as React from "react";
import { Check, Lock } from "lucide-react";

import { ChallengesProgressBar } from "@/components/challenges/challenges-progress-bar";
import type { BadgeMonth } from "@/lib/challenges-data";
import { cn } from "@/lib/utils";

type BadgeMonthCardProps = {
  badge: BadgeMonth;
  onClick?: () => void;
  className?: string;
};

export const BadgeMonthCard = React.memo(function BadgeMonthCard({
  badge,
  onClick,
  className,
}: BadgeMonthCardProps) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "dang-surface relative flex min-h-[140px] flex-col rounded-2xl p-4 text-left transition-shadow",
        badge.bg,
        onClick && "hover:shadow-md",
        badge.state === "locked" && "opacity-80",
        className
      )}
    >
      {badge.state === "earned" ? (
        <Check
          className="absolute bottom-3 left-3 size-5 text-emerald-600"
          strokeWidth={2.5}
        />
      ) : null}
      <span className="text-3xl">{badge.emoji}</span>
      <p className="mt-2 text-xs font-bold uppercase tracking-wide text-neutral-secondary">
        {badge.month}
      </p>
      <p className="mt-0.5 text-sm font-bold text-neutral-black">
        {badge.title}
      </p>
      {badge.state === "active" && badge.progress ? (
        <div className="mt-auto pt-3">
          <p className="text-xs font-semibold text-neutral-dark">
            {badge.progress.current} of {badge.progress.total}
          </p>
          <ChallengesProgressBar
            value={(badge.progress.current / badge.progress.total) * 100}
            variant="gold"
            className="mt-2"
          />
        </div>
      ) : null}
      {badge.state === "locked" ? (
        <p className="mt-auto flex items-center gap-1 pt-3 text-xs text-neutral-secondary">
          <Lock className="size-3" />
          {badge.opensLabel}
        </p>
      ) : null}
    </Tag>
  );
});