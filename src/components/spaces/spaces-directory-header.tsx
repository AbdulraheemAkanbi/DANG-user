"use client";

import * as React from "react";
import { LayoutGrid, List } from "lucide-react";

import { SPACE_CATEGORIES } from "@/lib/spaces-data";
import { cn } from "@/lib/utils";

const TABS = ["Discover", "My Spaces"] as const;

export type SpacesDirectoryTab = (typeof TABS)[number];
export type SpacesViewMode = "grid" | "list";

type SpacesDirectoryHeaderProps = {
  tab: SpacesDirectoryTab;
  onTabChange: (tab: SpacesDirectoryTab) => void;
  category: string;
  onCategoryChange: (category: string) => void;
  view: SpacesViewMode;
  onViewChange: (view: SpacesViewMode) => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
};

export const SpacesDirectoryHeader = React.memo(function SpacesDirectoryHeader({
  tab,
  onTabChange,
  category,
  onCategoryChange,
  view,
  onViewChange,
  searchQuery,
  onSearchQueryChange,
}: SpacesDirectoryHeaderProps) {
  return (
    <header className="pt-4 sm:pt-6">
      <h1 className="text-2xl font-bold text-neutral-black">Spaces</h1>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="inline-flex w-fit max-w-full shrink-0 self-start rounded-full border border-neutral-border bg-neutral-white p-1">
          {TABS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onTabChange(item)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                tab === item
                  ? "bg-primary-500 text-white"
                  : "text-neutral-secondary hover:text-neutral-dark"
              )}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto sm:justify-end">
          <input
            type="search"
            placeholder="Search spaces"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            className="h-10 min-w-0 flex-1 rounded-full border border-neutral-border bg-neutral-white px-4 text-sm text-neutral-black outline-none placeholder:text-neutral-placeholder focus:border-primary-400 focus:ring-2 focus:ring-primary-500/20 sm:w-[200px] sm:flex-none md:w-[240px]"
          />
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
                  : "text-neutral-placeholder hover:text-neutral-dark"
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
                  : "text-neutral-placeholder hover:text-neutral-dark"
              )}
            >
              <LayoutGrid className="size-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {SPACE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onCategoryChange(cat)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              category === cat
                ? "bg-primary-500 text-white"
                : "border border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface"
            )}
          >
            {cat}
          </button>
        ))}
      </div>
    </header>
  );
});