"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { PostLiveSessionBlock } from "@/components/feed/post-live-session-block";
import type { PostLive } from "@/lib/dummy-data";
import { spaceLivePath } from "@/lib/live-session/paths";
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
  const router = useRouter();

  const goToLiveRoom = React.useCallback(() => {
    onJoinSuccess?.();
    router.push(spaceLivePath(spaceId, live.eventId, { phase: "live" }));
  }, [live.eventId, onJoinSuccess, router, spaceId]);

  return (
    <PostLiveSessionBlock
      live={live}
      spaceId={spaceId}
      variant="promo"
      className={cn(className)}
      onJoinSuccess={goToLiveRoom}
    />
  );
});