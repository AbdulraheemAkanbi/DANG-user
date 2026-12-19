"use client";

import * as React from "react";

import { CreatePostBox } from "@/components/feed/create-post-box";
import { HomeFeedList } from "@/components/feed/home-feed-list";

type FollowingFeedProps = {
  onOpenComposer?: () => void;
};

export const FollowingFeed = React.memo(function FollowingFeed({
  onOpenComposer,
}: FollowingFeedProps) {
  return (
    <div>
      <CreatePostBox onOpenComposer={onOpenComposer} />
      <div className="flex flex-col gap-4 px-4 pb-4 sm:px-5">
        <HomeFeedList tab="following" />
      </div>
    </div>
  );
});