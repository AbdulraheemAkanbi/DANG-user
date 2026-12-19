"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import {
  useClearRecentSearchesMutation,
  useRecentSearchesQuery,
  useRemoveRecentSearchMutation,
  useUsersRecommendationsPreviewQuery,
  useUsersNearbyPreviewQuery,
  useUsersSearchQuery,
} from "@/app/(app)/sisters-near-you/api-requests/discovery";
import { SearchPeopleEmpty } from "@/components/sisters/search-people-empty";
import { SistersEmptySuggestions } from "@/components/sisters/sisters-empty-suggestions";
import { SistersSectionError } from "@/components/sisters/sisters-section-error";
import {
  SearchRecentsList,
  type SearchRecentItem,
} from "@/components/sisters/search-recents-list";
import { SisterListRowConnected } from "@/components/sisters/sister-list-row-connected";
import { SisterPageHeader } from "@/components/sisters/sister-page-header";
import { SisterProfileCardConnected } from "@/components/sisters/sister-profile-card-connected";
import { SisterSearchInput } from "@/components/sisters/sister-search-input";

export function SistersSearchView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qFromUrl = searchParams.get("q") ?? "";

  const [query, setQuery] = React.useState(qFromUrl);
  const [debouncedQuery, setDebouncedQuery] = React.useState(qFromUrl.trim());

  React.useEffect(() => {
    setQuery(qFromUrl);
  }, [qFromUrl]);

  React.useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(id);
  }, [query]);

  React.useEffect(() => {
    const id = setTimeout(() => {
      const trimmed = debouncedQuery;
      if (!trimmed) {
        router.replace("/sisters-near-you/search");
        return;
      }
      router.replace(
        `/sisters-near-you/search?q=${encodeURIComponent(trimmed)}`
      );
    }, 300);
    return () => clearTimeout(id);
  }, [debouncedQuery, router]);

  const onQueryChange = React.useCallback((next: string) => {
    setQuery(next);
  }, []);

  const clearSearch = React.useCallback(() => {
    setQuery("");
    setDebouncedQuery("");
    router.replace("/sisters-near-you/search");
  }, [router]);

  const searchQuery = useUsersSearchQuery(debouncedQuery, true);
  const recentsQuery = useRecentSearchesQuery();
  const recommendationsQuery = useUsersRecommendationsPreviewQuery({
    limit: 3,
  });
  const clearRecentsMutation = useClearRecentSearchesMutation();
  const removeRecentMutation = useRemoveRecentSearchMutation();

  const nearbyPreview = useUsersNearbyPreviewQuery({ pageSize: 3 });

  const results = searchQuery.data ?? [];
  const trimmed = debouncedQuery;
  const hasQuery = trimmed.length > 0;
  const canSearch = trimmed.length >= 2;
  const showResults = canSearch && !searchQuery.isPending && results.length > 0;
  const showBrowse = !canSearch;
  const showSearchError = canSearch && searchQuery.isError;
  const showNoMatch =
    canSearch
    && !searchQuery.isPending
    && !searchQuery.isError
    && searchQuery.isFetched
    && results.length === 0;

  const subtitle = React.useMemo(() => {
    if (!hasQuery) return "Find a sister by name or handle.";
    if (!canSearch) return "Type at least 2 characters to search.";
    if (searchQuery.isPending) return "Searching…";
    if (showResults) {
      const n = results.length;
      return `${n} member${n === 1 ? "" : "s"} match '${trimmed}'`;
    }
    if (showSearchError) return "Search failed — try again.";
    if (showNoMatch) {
      return `Nothing matched '${trimmed}'`;
    }
    return "Find a sister by name or handle.";
  }, [
    hasQuery,
    canSearch,
    searchQuery.isPending,
    showResults,
    results.length,
    trimmed,
    showNoMatch,
    showSearchError,
  ]);

  const suggested = recommendationsQuery.data?.items ?? [];
  const tryNearYou = nearbyPreview.data?.items ?? [];

  const recents: SearchRecentItem[] = React.useMemo(
    () =>
      (recentsQuery.data ?? []).map((sister) => ({
        id: sister.id,
        name: sister.name,
        handle: sister.handle,
        initials: sister.initials,
        color: sister.color,
      })),
    [recentsQuery.data],
  );

  const removeRecent = React.useCallback(
    (id: string) => {
      removeRecentMutation.mutate(id);
    },
    [removeRecentMutation],
  );

  const clearRecents = React.useCallback(() => {
    clearRecentsMutation.mutate();
  }, [clearRecentsMutation]);

  return (
    <div className="min-h-full w-full bg-neutral-background pb-8">
      <SisterPageHeader
        title="Search people"
        subtitle={subtitle}
        backHref="/sisters-near-you"
      />

      <div className="mt-4">
        <SisterSearchInput
          value={query}
          onChange={onQueryChange}
          onClear={clearSearch}
          autoFocus
        />

        {showBrowse ? (
          <>
            <SearchRecentsList
              items={recents}
              onRemove={removeRecent}
              onClearAll={clearRecents}
            />
            <section className="mt-8">
              <h2 className="text-xs font-bold uppercase tracking-wide text-neutral-placeholder">
                Suggested
              </h2>
              {recommendationsQuery.isPending ? (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-52 animate-pulse rounded-2xl bg-neutral-surface"
                    />
                  ))}
                </div>
              ) : recommendationsQuery.isError ? (
                <SistersSectionError
                  className="mt-3"
                  error={recommendationsQuery.error}
                  title="Could not load suggestions"
                />
              ) : suggested.length === 0 ? (
                <SistersEmptySuggestions compact className="mt-3" />
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {suggested.map((sister) => (
                    <SisterProfileCardConnected
                      key={sister.id}
                      sister={sister}
                      followVariant="solid"
                      showDismiss
                    />
                  ))}
                </div>
              )}
              <Link
                href="/sisters-near-you/suggestions"
                className="dang-follow-outline mt-4 flex h-11 w-full items-center justify-center rounded-full bg-transparent text-sm font-bold text-primary-500 transition-colors hover:bg-primary-50"
              >
                See all suggestions
              </Link>
            </section>
          </>
        ) : null}

        {showResults ? (
          <section className="mt-6">
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-placeholder">
              People
            </p>
            <div className="mt-3 space-y-3">
              {results.map((sister) => (
                <SisterListRowConnected key={sister.id} sister={sister} />
              ))}
            </div>
          </section>
        ) : null}

        {showSearchError ? (
          <SistersSectionError
            className="mt-6"
            error={searchQuery.error}
            title="Could not search people"
            compact={false}
          />
        ) : null}

        {showNoMatch ? (
          <>
            <SearchPeopleEmpty
              onClearSearch={clearSearch}
              className="mt-6"
              compact={false}
            />
            {tryNearYou.length > 0 ? (
              <section className="mt-8">
                <h2 className="text-sm font-bold text-neutral-black">
                  Try someone near you
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {tryNearYou.map((sister) => (
                    <SisterProfileCardConnected
                      key={sister.id}
                      sister={sister}
                      followVariant="solid"
                      showDismiss
                    />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}