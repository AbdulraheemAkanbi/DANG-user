"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";

import {
  SPACES_LIST_DEFAULT_PAGE_SIZE,
  useSpacesListQuery,
} from "@/app/spaces/api-requests";
import { PagePagination } from "@/components/ui/page-pagination";
import { SpaceCard } from "@/components/spaces/space-card";
import {
  SpacesDirectoryHeader,
  type SpacesDirectoryTab,
  type SpacesViewMode,
} from "@/components/spaces/spaces-directory-header";
import { SpaceListRow } from "@/components/spaces/space-list-row";
import { getApiErrorMessage } from "@/lib/api-error";
import { DISCOVER_CHIP_ALL } from "@/lib/spaces-directory-constants";
import {
  spacesDirectoryGrid,
  spacesDirectoryInsetX,
} from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

const SEARCH_DEBOUNCE_MS = 300;

function SpacesDirectorySkeleton({ view }: { view: SpacesViewMode }) {
  if (view === "grid") {
    return (
      <div className={spacesDirectoryGrid}>
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={`sk-grid-${i}`}
            className="dang-surface flex flex-col overflow-hidden bg-neutral-white"
          >
            <div className="h-[140px] animate-pulse bg-neutral-surface" />
            <div className="space-y-2 p-4">
              <div className="h-5 w-3/4 animate-pulse rounded-lg bg-neutral-surface" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-surface" />
              <div className="h-3 w-1/4 animate-pulse rounded bg-neutral-surface" />
              <div className="mt-4 h-10 animate-pulse rounded-full bg-neutral-surface" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={`sk-list-${i}`}
          className={cn(
            "dang-surface flex animate-pulse flex-row items-center gap-3 bg-neutral-white p-3 sm:gap-4 sm:p-4",
          )}
        >
          <div className="h-[72px] w-[88px] shrink-0 rounded-xl bg-neutral-surface sm:h-[88px] sm:w-[140px]" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-5 w-2/3 rounded-lg bg-neutral-surface" />
            <div className="h-3 w-1/2 rounded bg-neutral-surface" />
          </div>
          <div className="h-9 w-[88px] shrink-0 rounded-full bg-neutral-surface sm:h-10 sm:w-[120px]" />
        </div>
      ))}
    </div>
  );
}

export const SpacesDirectory = React.memo(function SpacesDirectory() {
  const searchParams = useSearchParams();
  const initialTab: SpacesDirectoryTab =
    searchParams.get("tab") === "mine" ? "My Spaces" : "Discover";
  const [tab, setTab] = React.useState<SpacesDirectoryTab>(initialTab);

  React.useEffect(() => {
    const fromUrl =
      searchParams.get("tab") === "mine" ? "My Spaces" : "Discover";
    setTab(fromUrl);
  }, [searchParams]);
  const [category, setCategory] = React.useState<string>(DISCOVER_CHIP_ALL);
  const [view, setView] = React.useState<SpacesViewMode>("list");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [debouncedQ, setDebouncedQ] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(SPACES_LIST_DEFAULT_PAGE_SIZE);

  React.useEffect(() => {
    const id = setTimeout(
      () => setDebouncedQ(searchQuery.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(id);
  }, [searchQuery]);

  React.useEffect(() => {
    setPage(1);
  }, [tab, category, debouncedQ]);

  const listQuery = useSpacesListQuery({
    tab: tab === "My Spaces" ? "mine" : "discover",
    category,
    q: debouncedQ || undefined,
    page,
    pageSize,
  });

  const pageData = listQuery.data;
  const spaces = pageData?.spaces ?? [];
  const totalPages = pageData?.totalPages ?? 1;
  const isSearching = debouncedQ.length > 0;
  const pendingDebounce = searchQuery.trim() !== debouncedQ;
  const showSkeleton =
    listQuery.isLoading
    || pendingDebounce
    || (listQuery.isFetching && isSearching);

  return (
    <div
      className={cn(
        "min-h-full w-full bg-neutral-background",
        spacesDirectoryInsetX,
      )}
    >
      <SpacesDirectoryHeader
        tab={tab}
        onTabChange={setTab}
        category={category}
        onCategoryChange={setCategory}
        view={view}
        onViewChange={setView}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
      />

      <div className="w-full py-4 sm:py-6">
        {showSkeleton ? <SpacesDirectorySkeleton view={view} /> : null}
        {!showSkeleton && listQuery.isError ? (
          <p className="py-12 text-center text-sm text-error">
            {getApiErrorMessage(listQuery.error, "Could not load spaces.")}
          </p>
        ) : null}
        {!showSkeleton && !listQuery.isError && spaces.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-secondary">
            {tab === "My Spaces"
              ? "You haven't joined any spaces yet."
              : isSearching
                ? `No spaces found for “${debouncedQ}”.`
                : "No spaces match your filters."}
          </p>
        ) : null}
        {!showSkeleton && !listQuery.isError && spaces.length > 0
          ? view === "grid"
            ? (
              <div className={spacesDirectoryGrid}>
                {spaces.map((space) => (
                  <SpaceCard key={space.id} space={space} />
                ))}
              </div>
            )
            : (
              <div className="flex flex-col gap-3">
                {spaces.map((space) => (
                  <SpaceListRow key={space.id} space={space} />
                ))}
              </div>
            )
          : null}
      </div>

      {!showSkeleton && !listQuery.isError && spaces.length > 0 ? (
        <footer className="w-full border-t border-neutral-border py-4">
          <PagePagination
            page={pageData?.page ?? page}
            pageSize={pageData?.pageSize ?? pageSize}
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
});