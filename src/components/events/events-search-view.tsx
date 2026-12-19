"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  Search,
  SearchX,
  Filter,
  X,
} from "lucide-react";

import {
  EVENTS_LIST_DEFAULT_PAGE_SIZE,
  useEventsListQuery,
} from "@/app/events/api-requests";
import { PagePagination } from "@/components/ui/page-pagination";
import { EventsActiveFilters } from "@/components/events/events-active-filters";
import { EventListRow } from "@/components/events/event-list-row";
import { EventsFilterChips } from "@/components/events/events-filter-chips";
import { EmptyState } from "@/components/ui/empty-state";
import { getApiErrorMessage } from "@/lib/api-error";

const SEARCH_DEBOUNCE_MS = 500;

function chipToFilters(chip: string, q: string) {
  const filters: {
    q?: string;
    when?: string;
    virtual?: boolean;
  } = {};
  const trimmed = q.trim();
  if (trimmed) filters.q = trimmed;
  if (chip === "Today") filters.when = "today";
  if (chip === "Week") filters.when = "week";
  if (chip === "Month") filters.when = "month";
  if (chip === "Virtual") filters.virtual = true;
  return filters;
}

const CHIP_ITEMS = [
  { id: "All", label: "All" },
  { id: "Today", label: "Today" },
  { id: "Week", label: "This Week" },
  { id: "Month", label: "This Month" },
  { id: "Virtual", label: "Virtual" },
] as const;

export function EventsSearchView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const qParam = searchParams.get("q") ?? "";
  const [q, setQ] = React.useState(qParam);
  const [debouncedQ, setDebouncedQ] = React.useState(qParam);
  const [chip, setChip] = React.useState("All");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(EVENTS_LIST_DEFAULT_PAGE_SIZE);

  React.useEffect(() => {
    setQ(qParam);
    setDebouncedQ(qParam);
  }, [qParam]);

  React.useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedQ(q.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(id);
  }, [q]);

  React.useEffect(() => {
    setPage(1);
  }, [chip, debouncedQ]);

  React.useEffect(() => {
    const trimmed = debouncedQ.trim();
    const fromUrl = qParam.trim();
    if (trimmed === fromUrl) return;
    router.replace(
      trimmed
        ? `/events/search?q=${encodeURIComponent(trimmed)}`
        : "/events/search",
    );
  }, [debouncedQ, qParam, router]);

  const pendingDebounce = q.trim() !== debouncedQ;
  const listQuery = useEventsListQuery({
    ...chipToFilters(chip, debouncedQ),
    page,
    pageSize,
  });
  const results = listQuery.data?.events ?? [];
  const resultCount = listQuery.data?.total ?? results.length;
  const totalPages = listQuery.data?.totalPages ?? 1;
  const showSkeleton =
    pendingDebounce || (listQuery.isPending && !listQuery.data);

  const activeFilters = React.useMemo(() => {
    const items: { id: string; label: string }[] = [];
    if (chip !== "All") {
      const label = CHIP_ITEMS.find((c) => c.id === chip)?.label ?? chip;
      items.push({ id: "chip", label });
    }
    const trimmedQ = debouncedQ.trim();
    if (trimmedQ) {
      items.push({ id: "q", label: trimmedQ });
    }
    return items;
  }, [chip, debouncedQ]);

  function clearQuery() {
    setQ("");
    setDebouncedQ("");
  }

  return (
    <div className="pb-10 pt-2 sm:px-6">
      <div className="flex items-center gap-3">
        <Link
          href="/events"
          className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Search</h1>
          <p className="text-sm text-neutral-secondary">
            Find events, hangouts and workshops across Dang.
          </p>
        </div>
      </div>

      <form
        className="relative mt-6 flex gap-2"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-neutral-placeholder" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search events"
            className="w-full rounded-xl border-2 border-primary-300 py-3 pl-12 pr-10 text-sm outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label="Search events"
            autoFocus
          />
          {q ? (
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2"
              aria-label="Clear"
              onClick={clearQuery}
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>
        <Link
          href="/events/filters"
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#EEEBFF] text-[#6B5BE6] transition-opacity hover:opacity-90"
          aria-label="Filters"
        >
          <Filter className="size-5" strokeWidth={2} />
        </Link>
      </form>

      <div className="mt-4 flex items-center justify-between gap-4">
        <EventsFilterChips
          value={chip}
          onChange={setChip}
          items={[...CHIP_ITEMS]}
        />
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <EventsActiveFilters
          items={activeFilters}
          onRemove={(id) => {
            if (id === "chip") setChip("All");
            if (id === "q") clearQuery();
          }}
        />
        <span className="shrink-0 text-sm font-semibold text-primary-600 sm:text-right">
          {resultCount} events found
        </span>
      </div>

      {listQuery.isError ? (
        <EmptyState
          className="mt-6"
          compact
          icon={Search}
          title="Search failed"
          description={getApiErrorMessage(
            listQuery.error,
            "Try again in a moment.",
          )}
          iconClassName="text-error"
          iconWrapClassName="bg-secondary-50"
        />
      ) : null}

      {!listQuery.isError ? (
        <ul className="mt-6 space-y-3">
          {showSkeleton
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
                    title="No events found"
                    description={
                      debouncedQ.trim()
                        ? `Nothing matched “${debouncedQ.trim()}”. Try another search or filter.`
                        : "Try a different keyword or browse Discover."
                    }
                  />
                </li>
              )
              : results.map((e) => (
                <li key={e.id}>
                  <EventListRow event={e} />
                </li>
              ))}
        </ul>
      ) : null}

      {!listQuery.isError && results.length > 0 && !showSkeleton ? (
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
    </div>
  );
}