"use client";

import * as React from "react";

import { useSpaceDetailQuery } from "@/app/spaces/api-requests";
import {
  AppAsideFeedFallback,
  asideRailSurfaceClassName,
} from "@/components/app/app-aside-feed-fallback";
import { SpaceAboutAside } from "@/components/spaces/space-about-aside";

type SpaceAboutAsideRouteProps = {
  spaceId: string;
  locked?: boolean;
  membersEnabled?: boolean;
};

export function SpaceAboutAsideRoute({
  spaceId,
  locked,
  membersEnabled,
}: SpaceAboutAsideRouteProps) {
  const query = useSpaceDetailQuery(spaceId);

  if (query.data) {
    return (
      <SpaceAboutAside
        space={query.data}
        spaceId={spaceId}
        locked={locked}
        membersEnabled={membersEnabled}
      />
    );
  }

  return (
    <aside className={asideRailSurfaceClassName}>
      <AppAsideFeedFallback />
    </aside>
  );
}