"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Clock, Search, X } from "lucide-react";

import { HistoryPostCard } from "@/components/history/history-post-card";
import type { HistoryTabId } from "@/lib/history-data";
import {
  HISTORY_BOOKMARKS,
  HISTORY_RECENT_SEARCHES,
  parseHistoryTab,
} from "@/lib/history-data";
import { cn } from "@/lib/utils";

const PILL_TABS: { id: HistoryTabId | "all"; label: string }[] = [
  { id: "all", label: "All history" },
  { id: "bookmarks", label: "Bookmarks" },
  { id: "videos", label: "Videos" },
  { id: "likes", label: "Likes" },
];

export function HistorySearchView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tabParam = searchParams.get("tab");
  const pill =
    tabParam === "videos" || tabParam === "likes" || tabParam === "bookmarks"
      ? tabParam
      : "all";
  const initialQ = searchParams.get("q") ?? "";
  const [q, setQ] = React.useState(initialQ);
  const noResults = q.trim().toLowerCase() === "zzzq";

  return (
    <div className="min-h-full w-full bg-neutral-background pb-8">
      <div className="flex items-center gap-3 pt-4 sm:pt-6">
        <Link
          href="/history"
          className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface"
          aria-label="Back"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-neutral-black">
            Search your history
          </h1>
          <p className="text-xs text-neutral-secondary">
            {noResults
              ? `Nothing in your bookmarks matches “${q}”`
              : "Looks in bookmarks, videos and likes"}
          </p>
        </div>
      </div>

      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search your bookmarks"
          className="h-12 w-full rounded-full border-2 border-primary-500 bg-neutral-white pl-10 pr-10 text-sm outline-none"
        />
        {q ? (
          <button
            type="button"
            onClick={() => setQ("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-placeholder hover:text-neutral-dark"
            aria-label="Clear"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {PILL_TABS.map((item) => {
          const active = pill === item.id;
          const href =
            item.id === "all"
              ? "/history/search"
              : `/history/search?tab=${item.id}`;
          return (
            <Link
              key={item.id}
              href={href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary-500 text-white"
                  : "border border-neutral-border bg-neutral-white text-neutral-black hover:bg-neutral-surface"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      {noResults ? (
        <div className="mx-auto mt-8 max-w-lg bg-transparent px-6 py-10 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-neutral-surface">
            <Search className="size-6 text-neutral-placeholder" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-neutral-black">
            Nothing matches that
          </h2>
          <p className="mt-2 text-sm text-neutral-secondary">
            Try another word or search all of your history instead.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => router.push("/history/search")}
              className="h-11 rounded-full bg-primary-500 font-bold text-white"
            >
              Search all history
            </button>
            <button
              type="button"
              onClick={() => setQ("")}
              className="h-11 rounded-full border border-neutral-border font-bold"
            >
              Clear search
            </button>
          </div>
        </div>
      ) : (
        <>
          <section className="mt-8">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
                Recent searches
              </h2>
              <button
                type="button"
                className="text-xs font-medium text-primary-500"
              >
                Clear all
              </button>
            </div>
            <ul className="mt-2 space-y-2">
              {HISTORY_RECENT_SEARCHES.map((term) => (
                <li key={term}>
                  <button
                    type="button"
                    onClick={() => setQ(term)}
                    className="dang-surface flex w-full items-center gap-3 bg-neutral-white px-4 py-3 text-left text-sm font-medium text-neutral-black"
                  >
                    <Clock className="size-4 text-neutral-placeholder" />
                    <span className="flex-1">{term}</span>
                    <X className="size-4 text-neutral-placeholder" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
              Saved most recently
            </h2>
            <ul className="mt-3 space-y-4">
              {HISTORY_BOOKMARKS.slice(0, 2).map((item) => (
                <li key={item.id}>
                  <HistoryPostCard item={item} tab={parseHistoryTab("bookmarks")} />
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}