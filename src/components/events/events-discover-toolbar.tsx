"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";

import { cn } from "@/lib/utils";

export function EventsDiscoverToolbar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        "min-[1101px]:flex-row min-[1101px]:items-center min-[1101px]:justify-between min-[1101px]:gap-4",
        className,
      )}
    >
      <h2 className="shrink-0 text-base font-bold sm:text-lg">Upcoming Events</h2>

      <div className="flex w-full min-w-0 items-center gap-2 min-[1101px]:max-w-md min-[1101px]:flex-1 min-[1101px]:justify-end xl:max-w-xl">
        <Link
          href="/events/search"
          className="relative flex h-10 min-w-0 flex-1 items-center rounded-xl border border-neutral-border bg-neutral-white pl-9 pr-3 text-sm text-neutral-placeholder transition-colors hover:bg-neutral-surface"
        >
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2"
            aria-hidden
          />
          Search the log
        </Link>

        <Link
          href="/events/calendar"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-xl border border-neutral-border bg-neutral-white px-3 text-sm font-medium whitespace-nowrap text-neutral-black transition-colors hover:bg-neutral-surface"
        >
          <span>Date range</span>
          <ChevronDown
            className="size-4 shrink-0 text-neutral-secondary"
            aria-hidden
          />
        </Link>
      </div>
    </div>
  );
}