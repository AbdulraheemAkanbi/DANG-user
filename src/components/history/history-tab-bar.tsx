"use client";

import * as React from "react";
import Link from "next/link";

import type { HistoryTabId } from "@/lib/history-data";
import { HISTORY_TABS } from "@/lib/history-data";
import { cn } from "@/lib/utils";

const LABELS: Record<HistoryTabId, string> = {
  bookmarks: "Bookmarks",
  videos: "Videos",
  likes: "Likes",
};

type HistoryTabBarProps = {
  tab: HistoryTabId;
  className?: string;
};

export const HistoryTabBar = React.memo(function HistoryTabBar({
  tab,
  className,
}: HistoryTabBarProps) {
  return (
    <div
      role="tablist"
      className={cn("flex justify-between gap-8 sm:gap-10", className)}
    >
      {HISTORY_TABS.map((id) => {
        const active = tab === id;
        return (
          <Link
            key={id}
            href={id === "bookmarks" ? "/history" : `/history?tab=${id}`}
            role="tab"
            aria-selected={active}
            className={cn(
              "relative pb-3 text-sm font-medium transition-colors px-16",
              active
                ? "font-bold text-neutral-black"
                : "text-neutral-placeholder hover:text-neutral-dark"
            )}
          >
            {LABELS[id]}
            {active ? (
              <span className="absolute bottom-0 left-1/2 h-0.5 w-[calc(100%+4px)] max-w-[72px] -translate-x-1/2 rounded-full bg-primary-500" />
            ) : null}
          </Link>
        );
      })}
    </div>
  );
});