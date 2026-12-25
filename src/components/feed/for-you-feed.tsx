"use client";

import * as React from "react";

import { CreatePostBox } from "@/components/feed/create-post-box";
import { HomeFeedList } from "@/components/feed/home-feed-list";
import { MarketingThumbnail } from "@/components/ui/marketing-thumbnail";

type ForYouFeedProps = {
  onOpenComposer?: () => void;
};

export const ForYouFeed = React.memo(function ForYouFeed({
  onOpenComposer,
}: ForYouFeedProps) {
  return (
    <div>
      <CreatePostBox onOpenComposer={onOpenComposer} />

      <div className="pb-4 max-[520px]:px-0 min-[521px]:px-4 sm:px-5">
        <article className="dang-surface mb-4 overflow-hidden bg-neutral-white">
          <div className="relative flex min-h-[140px] items-end overflow-hidden p-5 text-white sm:min-h-[160px]">
            <MarketingThumbnail
              seed="for-you-serum-promo"
              className="absolute inset-0"
              sizes="600px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/20" />
            <div className="relative z-[1]">
              <p className="text-xs font-medium uppercase tracking-wide text-white/80">
                DANG Signature Serum
              </p>
              <h2 className="mt-1 text-lg font-bold sm:text-xl">
                10% off, always on.
              </h2>
              <p className="mt-1 text-sm text-white/85">
                Soft skin systems for sisters who show up.
              </p>
            </div>
          </div>
        </article>
      </div>

      <div className="flex flex-col gap-4 pb-4 max-[520px]:px-0 min-[521px]:px-4 sm:px-5">
        <HomeFeedList tab="for_you" />
      </div>
    </div>
  );
});