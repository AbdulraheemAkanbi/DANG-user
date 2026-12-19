"use client";

import { useSpaceDetailQuery } from "@/app/spaces/api-requests";

export function SpacePostHeaderSubtitle({ spaceId }: { spaceId: string }) {
  const { data } = useSpaceDetailQuery(spaceId);
  if (!data?.name) return null;
  return (
    <span className="mt-0.5 block text-xs font-semibold text-primary-600">
      {data.name}
    </span>
  );
}