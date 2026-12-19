import { Suspense } from "react";

import { CommunityFeedView } from "@/components/community/community-feed-view";
import { CommunityFeedSkeleton } from "@/components/ui/content-skeleton";

export default function CommunityPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-full w-full bg-neutral-background py-4">
          <CommunityFeedSkeleton />
        </div>
      }
    >
      <CommunityFeedView />
    </Suspense>
  );
}