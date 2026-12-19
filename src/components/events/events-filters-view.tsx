"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, SearchX, SlidersHorizontal } from "lucide-react";

import {
  EVENTS_LIST_DEFAULT_PAGE_SIZE,
  useEventsListQuery,
} from "@/app/events/api-requests";
import { PagePagination } from "@/components/ui/page-pagination";
import { EventsActiveFilters } from "@/components/events/events-active-filters";
import { EventListRow } from "@/components/events/event-list-row";
import { EventsFilterChips } from "@/components/events/events-filter-chips";
import { EmptyState } from "@/components/ui/empty-state";
import { DISCOVER_CHIP_ALL, EVENT_CATEGORIES } from "@/lib/events-data";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";

const FILTER_META_ROWS = [
  { label: "Location", value: "Any" },
  { label: "Price", value: "Free & paid" },
  { label: "Date posted", value: "Anytime" },
  { label: "Age group", value: "All ages" },
  { label: "Duration", value: "Any length" },
] as const;

const POPULAR_SEARCHES = [
  "Networking",
  "Free Events",
  "Virtual",
  "Career",
  "Wellness",
  "Finance",
  "This Weekend",
] as const;

function FilterMetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-neutral-border py-3 text-sm last:border-b-0">
      <span className="font-medium text-neutral-black">{label}</span>
      <span className="text-neutral-secondary">{value}</span>
    </div>
  );
}

export function EventsFiltersView() {
  const [category, setCategory] = React.useState("Career");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(EVENTS_LIST_DEFAULT_PAGE_SIZE);
  const resultsRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    setPage(1);
  }, [category]);

  const listQuery = useEventsListQuery({
    category: category === DISCOVER_CHIP_ALL ? undefined : category,
    page,
    pageSize,
  });
  const results = listQuery.data?.events ?? [];
  const resultCount = listQuery.data?.total ?? results.length;
  const totalPages = listQuery.data?.totalPages ?? 1;

  const activeFilters =
    category === DISCOVER_CHIP_ALL
      ? []
      : [{ id: "category", label: category }];

  function clearCategory() {
    setCategory(DISCOVER_CHIP_ALL);
  }

  function resetFilters() {
    setCategory(DISCOVER_CHIP_ALL);
  }

  function onPopularClick(label: string) {
    if ((EVENT_CATEGORIES as readonly string[]).includes(label)) {
      setCategory(label);
      return;
    }
    if (label === "Virtual") setCategory("Virtual");
  }

  return (
    <div className="px-1 pb-10 pt-2">
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="h-fit rounded-[20px] border border-neutral-border bg-neutral-white p-5">
          <div className="flex items-center gap-2">
            <Link
              href="/events/search"
              className="inline-flex size-9 items-center justify-center rounded-full border border-neutral-border"
            >
              <ChevronLeft className="size-4" />
            </Link>
            <div>
              <h1 className="font-bold">Filters</h1>
              <p className="text-xs text-neutral-secondary">
                Narrow down events by what matters to you.
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-neutral-black">Category</p>
            <button
              type="button"
              className="text-xs font-semibold text-primary-500 hover:text-primary-600"
              onClick={clearCategory}
            >
              Clear all
            </button>
          </div>
          <EventsFilterChips
            className="mt-2"
            value={category}
            onChange={setCategory}
            items={EVENT_CATEGORIES.map((c) => ({ id: c, label: c }))}
          />

          <div className="mt-4 border-t border-neutral-border pt-2">
            {FILTER_META_ROWS.map((row) => (
              <FilterMetaRow key={row.label} label={row.label} value={row.value} />
            ))}
          </div>

          <p className="mt-5 text-sm font-bold text-neutral-black">
            Popular searches
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => onPopularClick(label)}
                className={cn(
                  "rounded-full border border-neutral-border bg-neutral-white px-3 py-1.5 text-xs font-medium text-neutral-dark transition-colors hover:bg-neutral-surface",
                  category === label && "border-primary-400 bg-primary-50 text-primary-700",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <ButtonRow
            count={resultCount}
            onReset={resetFilters}
            onShowResults={() => {
              resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        </aside>

        <section ref={resultsRef} className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <EventsActiveFilters
              items={activeFilters}
              onRemove={(id) => {
                if (id === "category") clearCategory();
              }}
            />
            <p className="shrink-0 text-sm font-semibold text-primary-600 sm:text-right">
              {resultCount} events found
            </p>
          </div>
          {listQuery.isError ? (
            <EmptyState
              className="mt-4"
              compact
              icon={SlidersHorizontal}
              title="Could not load results"
              description={getApiErrorMessage(
                listQuery.error,
                "Try again in a moment.",
              )}
              iconClassName="text-error"
              iconWrapClassName="bg-secondary-50"
            />
          ) : (
            <ul className="mt-4 space-y-3">
              {listQuery.isPending
                ? [1, 2, 3].map((i) => (
                    <li
                      key={i}
                      className="h-24 animate-pulse rounded-2xl bg-neutral-surface"
                    />
                  ))
                : results.length === 0
                  ? (
                    <li>
                      <EmptyState
                        compact
                        icon={SearchX}
                        title="No events in this category"
                        description="Try another category or return to Discover."
                      />
                    </li>
                  )
                  : results.map((e) => (
                    <li key={e.id}>
                      <EventListRow event={e} />
                    </li>
                  ))}
            </ul>
          )}
          {!listQuery.isError && results.length > 0 ? (
            <footer className="mt-6 w-full border-t border-neutral-border pt-4">
              <PagePagination
                page={listQuery.data?.page ?? page}
                pageSize={listQuery.data?.pageSize ?? pageSize}
                totalPages={totalPages}
                disabled={listQuery.isFetching}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            </footer>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function ButtonRow({
  count,
  onReset,
  onShowResults,
}: {
  count: number;
  onReset: () => void;
  onShowResults: () => void;
}) {
  return (
    <div className="mt-6 flex gap-2">
      <button
        type="button"
        className="flex-1 rounded-xl border border-neutral-border py-2.5 text-sm font-semibold"
        onClick={onReset}
      >
        Reset
      </button>
      <button
        type="button"
        className="flex-1 rounded-xl bg-primary-500 py-2.5 text-sm font-semibold text-white"
        onClick={onShowResults}
      >
        Show {count} results
      </button>
    </div>
  );
}