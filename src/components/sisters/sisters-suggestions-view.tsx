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

      <ul className="mt-6 flex w-full flex-col gap-2" role="list">
        {recommendationsQuery.isPending ? (
          [0, 1, 2, 3, 4].map((i) => (
            <li key={i} className="list-none">
              <div className="h-[4.5rem] w-full animate-pulse rounded-2xl bg-neutral-surface sm:h-24" />
            </li>
          ))
        ) : recommendationsQuery.isError ? (
          <li className="list-none">
            <SistersSectionError
              error={recommendationsQuery.error}
              title="Could not load suggestions"
              compact={false}
            />
          </li>
        ) : list.length === 0 ? (
          <li className="list-none">
            <SistersEmptySuggestions interest={interest} />
          </li>
        ) : (
          <>
            {list.map((sister) => (
              <li key={sister.id} className="list-none">
                <SisterListRowConnected sister={sister} compact />
              </li>
            ))}

            {recommendationsQuery.hasNextPage ? (
              <li className="list-none">
                <Button
                  variant="outline"
                  className="mt-1 w-full rounded-full"
                  disabled={recommendationsQuery.isFetchingNextPage}
                  onClick={() => recommendationsQuery.fetchNextPage()}
                >
                  {recommendationsQuery.isFetchingNextPage
                    ? "Loading…"
                    : "Load more"}
                </Button>
              </li>
            ) : null}
          </>
        )}
      </ul>
    </div>
  );
}