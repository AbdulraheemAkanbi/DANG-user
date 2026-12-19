"use client";

import * as React from "react";

import { useSpaceDetailQuery } from "@/app/spaces/api-requests";
import { SpaceDetailView } from "@/components/spaces/space-detail-view";
import { SpaceDetailSkeleton } from "@/components/ui/content-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { getApiErrorMessage } from "@/lib/api-error";
import { LayoutGrid } from "lucide-react";

type SpaceDetailRouteProps = {
  spaceId: string;
};

export function SpaceDetailRoute({ spaceId }: SpaceDetailRouteProps) {
  const query = useSpaceDetailQuery(spaceId);

  if (query.isLoading) {
    return <SpaceDetailSkeleton />;
  }

  if (query.isError || !query.data) {
    return (
      <div className="px-4 py-8 sm:py-12">
        <EmptyState
          icon={LayoutGrid}
          title={query.isError ? "Could not load space" : "Space not found"}
          description={
            query.isError
              ? getApiErrorMessage(query.error, "Try again in a moment.")
              : "This space may have been removed or the link is incorrect."
          }
          iconClassName={query.isError ? "text-error" : undefined}
          iconWrapClassName={query.isError ? "bg-secondary-50" : undefined}
        />
      </div>
    );
  }

  return <SpaceDetailView space={query.data} />;
}