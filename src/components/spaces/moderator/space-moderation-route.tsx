"use client";

import * as React from "react";
import Link from "next/link";

import { useSpaceDetailQuery } from "@/app/spaces/api-requests";
import { SpaceModerationQueueView } from "@/components/spaces/moderator/space-moderation-queue-view";
import { SpaceDetailSkeleton } from "@/components/ui/content-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { getApiErrorMessage } from "@/lib/api-error";
import { isSpaceModerator } from "@/lib/spaces-data";
import { spaceDetailPath } from "@/lib/spaces/normalize";
import { LayoutGrid, Shield } from "lucide-react";

type SpaceModerationRouteProps = {
  spaceId: string;
};

export function SpaceModerationRoute({ spaceId }: SpaceModerationRouteProps) {
  const query = useSpaceDetailQuery(spaceId);

  if (query.isLoading) {
    return <SpaceDetailSkeleton />;
  }

  if (query.isError || !query.data) {
    return (
      <div className="px-4 py-8">
        <EmptyState
          icon={LayoutGrid}
          title="Could not load space"
          description={getApiErrorMessage(query.error, "Try again later.")}
        />
      </div>
    );
  }

  const space = query.data;

  if (!isSpaceModerator(space)) {
    return (
      <div className="px-4 py-12">
        <EmptyState
          icon={Shield}
          title="Moderator access only"
          description="This queue is only available to space moderators."
        />
        <div className="mt-6 text-center">
          <Link
            href={spaceDetailPath(space)}
            className="text-sm font-semibold text-primary-600"
          >
            Back to space
          </Link>
        </div>
      </div>
    );
  }

  return <SpaceModerationQueueView space={space} />;
}