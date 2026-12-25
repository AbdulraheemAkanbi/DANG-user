"use client";

import * as React from "react";
import Link from "next/link";

import { useUsersNearbyInfiniteQuery } from "@/app/(app)/sisters-near-you/api-requests/discovery";
import {
  SistersInterestFilterSelect,
  type SistersInterestFilter,
} from "@/components/sisters/sisters-interest-filter-select";
import { SisterListRowConnected } from "@/components/sisters/sister-list-row-connected";
import { SisterPageHeader } from "@/components/sisters/sister-page-header";
import { SistersEmptyGeo } from "@/components/sisters/sisters-empty-geo";
import { SistersSectionError } from "@/components/sisters/sisters-section-error";
import { Button } from "@/components/ui/button";
import { formatNearbyCountSubtitle } from "@/lib/sisters/nearby-meta";

export function SistersNearbyListView() {
  const [interest, setInterest] = React.useState<SistersInterestFilter>(undefined);
  const nearbyQuery = useUsersNearbyInfiniteQuery({ interest });

  const items = React.useMemo(
    () => nearbyQuery.data?.pages.flatMap((p) => p.items) ?? [],
    [nearbyQuery.data],
  );
  const firstPage = nearbyQuery.data?.pages[0];

  const subtitle = React.useMemo(() => {
    return formatNearbyCountSubtitle(
      {
        basis: firstPage?.basis,
        city: firstPage?.city,
        radiusKm: firstPage?.radiusKm,
        total: firstPage?.total,
      },
      items.length,
    );
  }, [firstPage, items.length]);

  return (
    <div className="min-h-full w-full bg-neutral-background pb-8">
      <SisterPageHeader
        title="Sisters nearby"
        subtitle={subtitle}
        backHref="/sisters-near-you"
        trailing={
          <SistersInterestFilterSelect value={interest} onChange={setInterest} />
        }
      />

      {nearbyQuery.isPending ? (
        <ul className="mt-6 flex flex-col gap-2" role="list">
          {[0, 1, 2].map((i) => (
            <li key={i} className="list-none">
              <div className="h-[4.5rem] w-full animate-pulse rounded-2xl bg-neutral-surface sm:h-24" />
            </li>
          ))}
        </ul>
      ) : nearbyQuery.isError ? (
        <SistersSectionError
          className="mt-6"
          error={nearbyQuery.error}
          title="Could not load sisters nearby"
          compact={false}
        />
      ) : items.length === 0 ? (
        interest ? (
          <SistersEmptyGeo
            className="mt-6"
            showSpacesLink={false}
            title={`No ${interest} sisters nearby`}
            description="Try All interests or check back as more sisters join in your area."
          />
        ) : (
          <SistersEmptyGeo className="mt-6" />
        )
      ) : (
        <>
          {firstPage?.basis === "city" ? (
            <p className="mt-4 text-xs text-neutral-secondary">
              Based on your profile city.{" "}
              <Link
                href="/settings?section=sisters-location"
                className="font-medium text-primary-500"
              >
                Share location
              </Link>{" "}
              for distance-based matches.
            </p>
          ) : null}

          <ul className="mt-6 flex w-full flex-col gap-2" role="list">
            {items.map((sister) => (
              <li key={sister.id} className="list-none">
                <SisterListRowConnected sister={sister} compact />
              </li>
            ))}
          </ul>

          {nearbyQuery.hasNextPage ? (
            <Button
              variant="outline"
              className="mt-4 w-full rounded-full"
              disabled={nearbyQuery.isFetchingNextPage}
              onClick={() => nearbyQuery.fetchNextPage()}
            >
              {nearbyQuery.isFetchingNextPage ? "Loading…" : "Load more"}
            </Button>
          ) : null}
        </>
      )}
    </div>
  );
}