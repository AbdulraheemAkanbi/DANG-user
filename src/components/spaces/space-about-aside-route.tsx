"use client";

import * as React from "react";

import { useSpaceDetailQuery } from "@/app/spaces/api-requests";
import { SpaceAboutAside } from "@/components/spaces/space-about-aside";

type SpaceAboutAsideRouteProps = {
  spaceId: string;
};

export function SpaceAboutAsideRoute({ spaceId }: SpaceAboutAsideRouteProps) {
  const query = useSpaceDetailQuery(spaceId);
  if (!query.data) return null;
  return <SpaceAboutAside space={query.data} spaceId={spaceId} />;
}