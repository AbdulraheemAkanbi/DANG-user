"use client";

import * as React from "react";
import Link from "next/link";

import { useUsersNearbyPreviewQuery } from "@/app/(app)/sisters-near-you/api-requests/discovery";
import { AsideSisterNearbyRowConnected } from "@/components/app/aside-sister-nearby-row-connected";

type AsideSistersNearYouProps = {
  seeAllHref?: string;
};

export const AsideSistersNearYou = React.memo(function AsideSistersNearYou({
  seeAllHref = "/sisters-near-you/nearby",
}: AsideSistersNearYouProps) {
  const nearbyQuery = useUsersNearbyPreviewQuery({ pageSize: 3 });
  const sisters = nearbyQuery.data?.items ?? [];
  const basis = nearbyQuery.data?.basis;

  const seeAll = (
    <Link
      href={seeAllHref}
      className="shrink-0 text-sm font-medium text-primary-500 transition-colors hover:text-primary-600"
    >
      See all
    </Link>
  );

  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-neutral-black">Sisters near you</h2>
        {seeAll}
      </div>
      {nearbyQuery.isPending ? (
        <ul className="space-y-4">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex items-center gap-3">
              <div className="size-10 animate-pulse rounded-full bg-neutral-surface" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3 w-24 animate-pulse rounded bg-neutral-surface" />
                <div className="h-3 w-32 animate-pulse rounded bg-neutral-surface" />
              </div>
            </li>
          ))}
        </ul>
      ) : sisters.length === 0 ? (
        <p className="text-sm text-neutral-secondary">
          No members to show right now.
        </p>
      ) : (
        <>
          <ul className="space-y-4">
            {sisters.map((sister) => (
              <AsideSisterNearbyRowConnected key={sister.id} sister={sister} />
            ))}
          </ul>
          {basis === "city" ? (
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
        </>
      )}
    </section>
  );
});