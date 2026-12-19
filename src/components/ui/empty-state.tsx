"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Icon color (default primary) */
  iconClassName?: string;
  /** Circle behind icon */
  iconWrapClassName?: string;
  actions?: React.ReactNode;
  className?: string;
  compact?: boolean;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  iconClassName,
  iconWrapClassName,
  actions,
  className,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "w-full bg-transparent text-center",
        compact ? "px-4 py-8 sm:px-6" : "mx-auto max-w-lg px-6 py-10 sm:px-10",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto flex items-center justify-center rounded-full bg-primary-50",
          compact ? "size-12" : "size-16",
          iconWrapClassName,
        )}
      >
        <Icon
          className={cn(
            compact ? "size-6" : "size-8",
            "text-primary-500",
            iconClassName,
          )}
        />
      </div>
      <h2
        className={cn(
          "font-bold text-neutral-black",
          compact ? "mt-4 text-base" : "mt-5 text-xl",
        )}
      >
        {title}
      </h2>
      <p
        className={cn(
          "leading-relaxed text-neutral-secondary",
          compact ? "mt-1.5 text-xs sm:text-sm" : "mt-2 text-sm",
        )}
      >
        {description}
      </p>
      {actions ? (
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          {actions}
        </div>
      ) : null}
    </div>
  );
}