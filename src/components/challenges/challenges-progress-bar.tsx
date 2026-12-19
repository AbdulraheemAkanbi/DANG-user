"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type ChallengesProgressBarProps = {
  value: number;
  className?: string;
  variant?: "green" | "purple" | "gold";
};

const fill: Record<NonNullable<ChallengesProgressBarProps["variant"]>, string> = {
  green: "bg-emerald-500",
  purple: "bg-primary-500",
  gold: "bg-gradient-to-r from-amber-400 to-amber-500",
};

export const ChallengesProgressBar = React.memo(function ChallengesProgressBar({
  value,
  className,
  variant = "green",
}: ChallengesProgressBarProps) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-neutral-border/60",
        className
      )}
    >
      <div
        className={cn("h-full rounded-full transition-all", fill[variant])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
});