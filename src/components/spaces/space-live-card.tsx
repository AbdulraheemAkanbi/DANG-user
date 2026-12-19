"use client";

import * as React from "react";

import { PostLiveSessionBlock } from "@/components/feed/post-live-session-block";
import type { PostLive } from "@/lib/dummy-data";
import { cn } from "@/lib/utils";

type SpaceLiveCardProps = {
  live: PostLive;
  spaceId: string;
  onJoinSuccess?: () => void;
  className?: string;
};

export const SpaceLiveCard = React.memo(function SpaceLiveCard({
  live,
  spaceId,
  onJoinSuccess,
  className,
}: SpaceLiveCardProps) {
  return (
    <PostLiveSessionBlock
      live={live}
      spaceId={spaceId}
      variant="promo"
      className={cn(className)}
      onJoinSuccess={onJoinSuccess}
    />
  );
});