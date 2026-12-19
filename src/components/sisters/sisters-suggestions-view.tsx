"use client";

import * as React from "react";
import { useUsersRecommendationsInfiniteQuery } from "@/app/(app)/sisters-near-you/api-requests/discovery";
import {
  SistersInterestFilterSelect,
  type SistersInterestFilter,
} from "@/components/sisters/sisters-interest-filter-select";
import { SisterListRowConnected } from "@/components/sisters/sister-list-row-connected";
import { SisterPageHeader } from "@/components/sisters/sister-page-header";
import { SistersEmptySuggestions } from "@/components/sisters/sisters-empty-suggestions";
import { SistersSectionError } from "@/components/sisters/sisters-section-error";
import { Button } from "@/components/ui/button";

export function SistersSuggestionsView() {
  const [interest, setInterest] = React.useState<SistersInterestFilter>(undefined);
  const recommendationsQuery = useUsersRecommendationsInfiniteQuery({ interest });

  const list = React.useMemo(
    () => recommendationsQuery.data?.pages.flatMap((p) => p.items) ?? [],
    [recommendationsQuery.data],
  );

  return (
    <div className="min-h-full w-full bg-neutral-background pb-8">
      <SisterPageHeader
        title="Suggestions"
        subtitle="Based on who you follow and your Spaces"
        backHref="/sisters-near-you"
        trailing={
          <SistersInterestFilterSelect
            value={interest}
            onChange={setInterest}
          />
        }
      />

      <div className="mt-6 space-y-3">
        {recommendationsQuery.isPending ? (
          [0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl bg-neutral-surface"
            />
          ))
        ) : recommendationsQuery.isError ? (
          <SistersSectionError
            error={recommendationsQuery.error}
            title="Could not load suggestions"
            compact={false}
          />
        ) : list.length === 0 ? (
          <SistersEmptySuggestions interest={interest} />
        ) : (
          <>
            {list.map((sister) => (
              <SisterListRowConnected key={sister.id} sister={sister} />
            ))}

            {recommendationsQuery.hasNextPage ? (
              <Button
                variant="outline"
                className="mt-4 w-full rounded-full"
                disabled={recommendationsQuery.isFetchingNextPage}
                onClick={() => recommendationsQuery.fetchNextPage()}
              >
                {recommendationsQuery.isFetchingNextPage
                  ? "Loading…"
                  : "Load more"}
              </Button>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}