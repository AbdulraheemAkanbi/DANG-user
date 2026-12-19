"use client";

import * as React from "react";
import Link from "next/link";

import {
  useUsersNearbyPreviewQuery,
  useUsersRecommendationsPreviewQuery,
} from "@/app/(app)/sisters-near-you/api-requests/discovery";
import { SisterProfileCardConnected } from "@/components/sisters/sister-profile-card-connected";
import { SistersCategoryChips } from "@/components/sisters/sisters-category-chips";
import { SistersEmptyGeo } from "@/components/sisters/sisters-empty-geo";
import { SistersEmptySuggestions } from "@/components/sisters/sisters-empty-suggestions";
import { SistersSectionError } from "@/components/sisters/sisters-section-error";
import { SistersSectionHeader } from "@/components/sisters/sisters-section-header";
import { formatNearbyCountSubtitle } from "@/lib/sisters/nearby-meta";
import { categoryToNearbyInterest } from "@/lib/sisters/normalize";
import type { SisterCategory } from "@/lib/sisters-data";

const NEARBY_PREVIEW = 6
const SUGGESTIONS_PREVIEW = 3

export function SistersHubView() {
  const [category, setCategory] = React.useState<SisterCategory>("All");
  const interest = categoryToNearbyInterest(category);

  const nearbyQuery = useUsersNearbyPreviewQuery({
    interest,
    pageSize: NEARBY_PREVIEW,
  });
  const recommendationsQuery = useUsersRecommendationsPreviewQuery({
    limit: SUGGESTIONS_PREVIEW,
  });

  const nearby = nearbyQuery.data?.items ?? [];
  const mayKnow = recommendationsQuery.data?.items ?? [];
  const meta = nearbyQuery.data;

  const subtitle = React.useMemo(() => {
    if (category !== "All") {
      const label = category === "Finances" ? "Finance" : category;
      const base = formatNearbyCountSubtitle(
        {
          basis: meta?.basis,
          city: meta?.city,
          radiusKm: meta?.radiusKm,
          total: meta?.total,
        },
        nearby.length,
      );
      return `${base} · ${label}`;
    }
    return formatNearbyCountSubtitle(
      {
        basis: meta?.basis,
        city: meta?.city,
        radiusKm: meta?.radiusKm,
        total: meta?.total,
      },
      nearby.length,
    );
  }, [category, meta, nearby.length]);

  const sectionNearbyTitle =
    category === "Finances" ? "Sisters nearby · Finance" : "Sisters nearby";

  const nearbyEmpty =
    !nearbyQuery.isPending && !nearbyQuery.isError && nearby.length === 0;
  const suggestionsEmpty =
    !recommendationsQuery.isPending
    && !recommendationsQuery.isError
    && mayKnow.length === 0;

  return (
    <div className="min-h-full w-full bg-neutral-background pb-8">
      <header className="pt-4 sm:pt-6">
        <h1 className="text-2xl font-bold text-neutral-black">Sisters near you</h1>
        <p className="mt-1 text-sm text-neutral-secondary">{subtitle}</p>
        <SistersCategoryChips
          value={category}
          onChange={setCategory}
          className="mt-4"
        />
      </header>

      <div className="mt-6 space-y-8">
        <section>
          <SistersSectionHeader
            title={sectionNearbyTitle}
            seeAllHref="/sisters-near-you/nearby"
          />
          {nearbyQuery.isPending ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: NEARBY_PREVIEW }).map((_, i) => (
                <div
                  key={i}
                  className="h-52 animate-pulse rounded-2xl bg-neutral-surface"
                />
              ))}
            </div>
          ) : nearbyQuery.isError ? (
            <SistersSectionError
              error={nearbyQuery.error}
              title="Could not load sisters nearby"
            />
          ) : nearbyEmpty ? (
            category === "All" ? (
              <SistersEmptyGeo />
            ) : (
              <SistersEmptyGeo
                showSpacesLink={false}
                title={`No ${category} sisters nearby`}
                description="Try another category or check back as more sisters join in your area."
              />
            )
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {nearby.map((sister) => (
                <SisterProfileCardConnected
                  key={sister.id}
                  sister={sister}
                  variant="hub"
                  followVariant="solid"
                  showDismiss
                />
              ))}
            </div>
          )}
          {meta?.basis === "city" && !nearbyEmpty ? (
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
        </section>

        <section>
          <SistersSectionHeader
            title="People you may know"
            seeAllHref="/sisters-near-you/suggestions"
          />
          {recommendationsQuery.isPending ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-52 animate-pulse rounded-2xl bg-neutral-surface"
                />
              ))}
            </div>
          ) : recommendationsQuery.isError ? (
            <SistersSectionError
              error={recommendationsQuery.error}
              title="Could not load people you may know"
            />
          ) : suggestionsEmpty ? (
            <SistersEmptySuggestions compact />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {mayKnow.map((sister) => (
                <SisterProfileCardConnected
                  key={sister.id}
                  sister={sister}
                  variant="hub"
                  followVariant="outline"
                  showDismiss
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}