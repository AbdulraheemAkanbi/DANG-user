"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bookmark,
  ChevronRight,
  Heart,
  PlaySquare,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { HistoryTabId } from "@/lib/history-data";
import {
  HISTORY_CARRY_ON,
  HISTORY_COUNTS,
  HISTORY_LIKE_TOPICS,
  HISTORY_SAVED_FROM,
  HISTORY_TRY_SPACES,
  HISTORY_TABS,
} from "@/lib/history-data";
import { cn } from "@/lib/utils";

const NAV_META: Record<
  HistoryTabId,
  { icon: React.ComponentType<{ className?: string }>; countLabel: string }
> = {
  bookmarks: {
    icon: Bookmark,
    countLabel: `${HISTORY_COUNTS.bookmarks} saved`,
  },
  videos: {
    icon: PlaySquare,
    countLabel: `${HISTORY_COUNTS.videos} watched`,
  },
  likes: {
    icon: Heart,
    countLabel: `${HISTORY_COUNTS.likes} liked`,
  },
};

const NAV_LABELS: Record<HistoryTabId, string> = {
  bookmarks: "Bookmarks",
  videos: "Videos",
  likes: "Likes",
};

export function HistoryAsideYourHistory({ tab }: { tab: HistoryTabId }) {
  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <h2 className="text-sm font-bold text-neutral-black">Your history</h2>
      <ul className="mt-3 space-y-1">
        {HISTORY_TABS.map((id) => {
          const active = tab === id;
          const Icon = NAV_META[id].icon;
          const href =
            id === "bookmarks" ? "/history" : `/history?tab=${id}`;
          return (
            <li key={id}>
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors",
                  active ? "bg-primary-50" : "hover:bg-neutral-surface"
                )}
              >
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg",
                    active ? "bg-primary-100 text-primary-500" : "bg-neutral-surface text-neutral-dark"
                  )}
                >
                  <Icon className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block text-sm font-bold",
                      active ? "text-primary-600" : "text-neutral-black"
                    )}
                  >
                    {NAV_LABELS[id]}
                  </span>
                  <span className="block text-xs text-neutral-placeholder">
                    {NAV_META[id].countLabel}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function HistoryAsideSavedFrom() {
  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-neutral-black">Saved from</h2>
        <button
          type="button"
          className="text-sm font-medium text-primary-500 hover:text-primary-600"
        >
          See all
        </button>
      </div>
      <ul className="mt-3 space-y-2">
        {HISTORY_SAVED_FROM.map((row) => (
          <li key={row.id}>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl py-2 text-left transition-colors hover:bg-neutral-surface"
            >
              <span
                className={cn("size-10 shrink-0 rounded-lg", row.tone)}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-neutral-black">
                  {row.name}
                </span>
                <span className="block text-xs text-neutral-placeholder">
                  {row.count} bookmarks
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-neutral-placeholder" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

type KeepingTidyProps = {
  onSelectRemove: () => void;
  onClearAll: () => void;
};

export function HistoryAsideKeepingTidy({
  onSelectRemove,
  onClearAll,
}: KeepingTidyProps) {
  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <h2 className="text-sm font-bold text-neutral-black">Keeping it tidy</h2>
      <p className="mt-2 text-xs leading-relaxed text-neutral-secondary">
        Bookmarks stay private. Removing them does not unlike, unfollow, or
        notify anyone.
      </p>
      <div className="mt-4 flex flex-col gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full rounded-full border-neutral-border font-bold"
          onClick={onSelectRemove}
        >
          Select and remove
        </Button>
        <button
          type="button"
          onClick={onClearAll}
          className="text-sm font-medium text-secondary-500 hover:text-secondary-600"
        >
          Clear all bookmarks
        </button>
      </div>
    </section>
  );
}

export function HistoryAsideCarryOnWatching() {
  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <h2 className="text-sm font-bold text-neutral-black">
        Carry on watching
      </h2>
      <ul className="mt-3 space-y-3">
        {HISTORY_CARRY_ON.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl text-left transition-colors hover:bg-neutral-surface"
            >
              <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-[#2D3748] to-[#0F1419]">
                <PlaySquare className="size-5 text-white/90" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-neutral-black">
                  {item.title}
                </span>
                <span className="block text-xs text-neutral-placeholder">
                  {item.remaining}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HistoryAsideWhatYouLikeMost() {
  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <h2 className="text-sm font-bold text-neutral-black">
        What you like most
      </h2>
      <ul className="mt-4 space-y-4">
        {HISTORY_LIKE_TOPICS.map((row) => (
          <li key={row.tag}>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-primary-600">{row.tag}</span>
              <span className="text-neutral-placeholder">{row.count}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-neutral-surface">
              <div
                className="h-full rounded-full bg-primary-500"
                style={{ width: `${row.pct}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HistoryAsideTryTheseFirst() {
  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-neutral-black">Try these first</h2>
        <button
          type="button"
          className="text-sm font-medium text-primary-500 hover:text-primary-600"
        >
          See all
        </button>
      </div>
      <ul className="mt-3 space-y-4">
        {HISTORY_TRY_SPACES.map((space) => (
          <li key={space.id} className="flex items-center gap-3">
            <span
              className="flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
              style={{ backgroundColor: space.color }}
            >
              {space.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-neutral-black">
                {space.name}
              </p>
              <p className="truncate text-xs text-neutral-secondary">
                {space.meta}
              </p>
            </div>
            <button
              type="button"
              className="dang-follow-outline h-8 shrink-0 rounded-full bg-transparent px-3.5 text-xs font-bold text-primary-500 transition-colors hover:bg-primary-50"
            >
              Follow
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

type SelectedAsideProps = {
  count: number;
  onRemove: () => void;
  onClearSelection: () => void;
};

export function HistoryAsideSelected({
  count,
  onRemove,
  onClearSelection,
}: SelectedAsideProps) {
  if (count === 0) return null;

  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <h2 className="text-sm font-bold text-neutral-black">Selected</h2>
      <p className="mt-2 text-xs leading-relaxed text-neutral-secondary">
        {count} bookmark{count === 1 ? "" : "s"} selected. Removing them does
        not unlike, unfollow or tell the author anything.
      </p>
      <div className="mt-4 flex flex-col gap-2">
        <Button
          type="button"
          variant="brand"
          className="h-10 w-full rounded-full font-bold"
          onClick={onRemove}
        >
          Remove {count} bookmark{count === 1 ? "" : "s"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full rounded-full border-neutral-border font-bold"
          onClick={onClearSelection}
        >
          Clear selection
        </Button>
      </div>
    </section>
  );
}