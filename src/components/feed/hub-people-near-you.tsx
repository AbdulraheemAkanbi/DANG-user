"use client";

import * as React from "react";

import { useUsersRecommendationsPreviewQuery } from "@/app/(app)/sisters-near-you/api-requests/discovery";
import { HUB_HORIZONTAL_RAIL_SNAP } from "@/components/feed/hub-layout";
import { HubSectionHeader } from "@/components/feed/hub-section-header";
import { SisterProfileCardConnected } from "@/components/sisters/sister-profile-card-connected";
import { cn } from "@/lib/utils";

/** Design width for People near you cards on Dang Hub (horizontal rail). */
const HUB_NEARBY_CARD_CLASS =
  "w-[212px] max-w-[min(212px,calc(100vw-2.5rem))] shrink-0 snap-start";

/** Dang Hub — `GET /users/recommendations?page=1&pageSize=10` */
const HUB_RECOMMENDATIONS_PAGE_SIZE = 10;

export const HubPeopleNearYou = React.memo(function HubPeopleNearYou() {
  const recommendationsQuery = useUsersRecommendationsPreviewQuery({
    pageSize: HUB_RECOMMENDATIONS_PAGE_SIZE,
  });
  const people = recommendationsQuery.data?.items ?? [];

  if (recommendationsQuery.isPending) {
    return (
      <section>
        <HubSectionHeader
          title="People near you"
          seeAllHref="/sisters-near-you/suggestions"
        />
        <div className={HUB_HORIZONTAL_RAIL_SNAP}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={cn(
                HUB_NEARBY_CARD_CLASS,
                "h-[244px] animate-pulse rounded-[20px] bg-neutral-surface shadow-sm",
              )}
            />
          ))}
        </div>
      </section>
    );
  }

  if (recommendationsQuery.isError || people.length === 0) {
    return null;
  }

  return (
    <section>
      <HubSectionHeader
        title="People near you"
        seeAllHref="/sisters-near-you/suggestions"
      />
      <div className={HUB_HORIZONTAL_RAIL_SNAP}>
        {people.map((person) => (
          <SisterProfileCardConnected
            key={person.id}
            sister={person}
            variant="hub"
            showMutuals={false}
            followVariant="solid"
            className={HUB_NEARBY_CARD_CLASS}
          />
        ))}
      </div>
    </section>
  );
});