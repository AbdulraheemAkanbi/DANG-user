"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";

import { cn } from "@/lib/utils";

export function EventsDiscoverToolbar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <h2 className="shrink-0 text-base font-bold sm:text-lg">Upcoming Events</h2>

      <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:justify-end">
        <Link
          href="/events/search"
          className="relative flex h-10 w-full max-w-[400px] min-w-0 items-center rounded-xl border border-neutral-border bg-neutral-white pl-9 pr-3 text-sm text-neutral-placeholder transition-colors hover:bg-neutral-surface sm:w-[400px] sm:shrink-0"
        >
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2"
            aria-hidden
          />
          Search the log
        </Link>

        <Link
          href="/events/calendar"
          className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-neutral-border bg-neutral-white px-4 text-sm font-medium text-neutral-black transition-colors hover:bg-neutral-surface sm:w-auto sm:min-w-[9.5rem] sm:justify-between"
        >
          <span>Date range</span>
          <ChevronDown className="size-4 shrink-0 text-neutral-secondary" aria-hidden />
        </Link>
      </div>
    </div>
  );
}