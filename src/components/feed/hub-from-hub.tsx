"use client";

import * as React from "react";

import {
  POSTS_HUB_HOME_ROW_LIMIT,
  usePostsHubPreviewQuery,
} from "@/app/(app)/home/api-requests/posts/hub";
import { HubPostCard } from "@/components/feed/hub-post-card";
import { HUB_HORIZONTAL_RAIL } from "@/components/feed/hub-layout";
import { HubSectionHeader } from "@/components/feed/hub-section-header";
import { cn } from "@/lib/utils";

const HUB_POST_CARD_CLASS =
  "w-[212px] max-w-[min(212px,calc(100vw-2.5rem))] shrink-0 snap-start sm:w-full sm:max-w-none sm:shrink";

export const HubFromHub = React.memo(function HubFromHub() {
  const hubQuery = usePostsHubPreviewQuery({ limit: POSTS_HUB_HOME_ROW_LIMIT })
  const posts = hubQuery.data?.posts ?? []

  if (hubQuery.isPending) {
    return (
      <section>
        <HubSectionHeader title="From Hub" showSeeAll={false} />
        <div
          className={cn(
            HUB_HORIZONTAL_RAIL,
            "sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible",
          )}
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className={cn(
                HUB_POST_CARD_CLASS,
                "h-[196px] animate-pulse rounded-[20px] bg-neutral-surface",
              )}
            />
          ))}
        </div>
      </section>
    )
  }

  if (hubQuery.isError || posts.length === 0) {
    return null
  }

  return (
    <section>
      <HubSectionHeader title="From Hub" showSeeAll={false} />
      <div
        className={cn(
          HUB_HORIZONTAL_RAIL,
          "sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible",
        )}
      >
        {posts.map((post) => (
          <HubPostCard key={post.id} post={post} className={HUB_POST_CARD_CLASS} />
        ))}
      </div>
    </section>
  )
});