"use client";

import { LayoutGrid, List } from "lucide-react";

import type { LearningHubTab } from "@/lib/learning-data";
import {
  LEARNING_DISCOVER_CHIPS,
  MY_COURSES_STATUS_CHIPS,
  type LearningDiscoverChip,
  type MyCoursesStatusChip,
} from "@/lib/learning/course-list-ui";
import { cn } from "@/lib/utils";

export type LearningViewMode = "grid" | "list";

const HUB_TABS: { id: LearningHubTab; label: string }[] = [
  { id: "discover", label: "Discover" },
  { id: "my", label: "My courses" },
];

type LearningHubHeaderProps = {
  tab: LearningHubTab;
  onTabChange: (tab: LearningHubTab) => void;
  discoverChip: LearningDiscoverChip;
  onDiscoverChipChange: (c: LearningDiscoverChip) => void;
  myStatusChip: MyCoursesStatusChip;
  onMyStatusChipChange: (c: MyCoursesStatusChip) => void;
  view: LearningViewMode;
  onViewChange: (v: LearningViewMode) => void;
  query: string;
  onQueryChange: (q: string) => void;
};

export function LearningHubHeader({
  tab,
  onTabChange,
  discoverChip,
  onDiscoverChipChange,
  myStatusChip,
  onMyStatusChipChange,
  view,
  onViewChange,
  query,
  onQueryChange,
}: LearningHubHeaderProps) {
  return (
    <header className="pt-4 sm:pt-6">
      <h1 className="text-2xl font-bold text-neutral-black">Learning Hub</h1>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="inline-flex w-fit max-w-full shrink-0 self-start rounded-full border border-neutral-border bg-neutral-white p-1">
          {HUB_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                tab === item.id
                  ? "bg-primary-500 text-white"
                  : "text-neutral-secondary hover:text-neutral-dark",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto sm:justify-end">
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search Courses"
            className="h-10 min-w-0 flex-1 rounded-full border border-neutral-border bg-neutral-white px-4 text-sm outline-none placeholder:text-neutral-placeholder focus:border-primary-400 sm:w-[200px] sm:flex-none md:w-[240px]"
          />
          <ViewToggle view={view} onViewChange={onViewChange} />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {tab === "discover"
          ? LEARNING_DISCOVER_CHIPS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onDiscoverChipChange(cat)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  discoverChip === cat
                    ? "bg-primary-500 text-white"
                    : "border border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface",
                )}
              >
                {cat}
              </button>
            ))
          : MY_COURSES_STATUS_CHIPS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onMyStatusChipChange(cat)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  myStatusChip === cat
                    ? "bg-primary-500 text-white"
                    : "border border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface",
                )}
              >
                {cat}
              </button>
            ))}
      </div>
    </header>
  );
}

export function ViewToggle({
  view,
  onViewChange,
}: {
  view: LearningViewMode;
  onViewChange: (v: LearningViewMode) => void;
}) {
  return (
    <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-neutral-border bg-neutral-white p-1">
      <button
        type="button"
        onClick={() => onViewChange("list")}
        aria-label="List view"
        aria-pressed={view === "list"}
        className={cn(
          "inline-flex size-8 items-center justify-center rounded-full transition-colors",
          view === "list"
            ? "bg-primary-500 text-white"
            : "text-neutral-placeholder hover:text-neutral-dark",
        )}
      >
        <List className="size-4" strokeWidth={1.75} />
      </button>
      <button
        type="button"
        onClick={() => onViewChange("grid")}
        aria-label="Grid view"
        aria-pressed={view === "grid"}
        className={cn(
          "inline-flex size-8 items-center justify-center rounded-full transition-colors",
          view === "grid"
            ? "bg-primary-500 text-white"
            : "text-neutral-placeholder hover:text-neutral-dark",
        )}
      >
        <LayoutGrid className="size-4" strokeWidth={1.75} />
      </button>
    </div>
  );
}