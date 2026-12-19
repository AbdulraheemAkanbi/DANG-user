"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";

import { useSpacesListQuery } from "@/app/spaces/api-requests";
import { MarketingThumbnail } from "@/components/ui/marketing-thumbnail";
import type { SpaceListItem } from "@/lib/spaces-data";
import { spaceDetailPath } from "@/lib/spaces/normalize";
import { cn } from "@/lib/utils";

const ASIDE_SPACES_PAGE_SIZE = 3;

function spaceRailMeta(space: SpaceListItem): string {
  const members =
    typeof space.memberCount === "string"
      ? space.memberCount
      : String(space.memberCount);
  return `${members} members • ${space.category}`;
}

function isJoinableSpace(space: SpaceListItem): boolean {
  return !space.isMember && !space.applicationPending;
}

type AsideSpacesNearYouProps = {
  title?: string;
  variant?: "near" | "anyone";
  className?: string;
};

export const AsideSpacesNearYou = React.memo(function AsideSpacesNearYou({
  title = "Spaces near you",
  variant = "near",
  className,
}: AsideSpacesNearYouProps) {
  const listQuery = useSpacesListQuery({
    tab: "discover",
    page: 1,
    pageSize: ASIDE_SPACES_PAGE_SIZE,
  });

  const items = React.useMemo(() => {
    const spaces = listQuery.data?.spaces ?? [];
    if (variant === "anyone") {
      return spaces.filter(isJoinableSpace).slice(0, ASIDE_SPACES_PAGE_SIZE);
    }
    return spaces.slice(0, ASIDE_SPACES_PAGE_SIZE);
  }, [listQuery.data?.spaces, variant]);

  return (
    <section className={cn("dang-surface w-full bg-neutral-white p-4", className)}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="min-w-0 truncate text-sm font-bold text-neutral-black">
          {title}
        </h2>
        <Link
          href="/spaces"
          className="shrink-0 text-sm font-medium text-primary-500 transition-colors hover:text-primary-600"
        >
          See all
        </Link>
      </div>

      {listQuery.isPending ? (
        <ul className="space-y-3" aria-hidden>
          {[1, 2, 3].map((i) => (
            <li key={i} className="flex items-center gap-3">
              <div className="size-12 shrink-0 animate-pulse rounded-xl bg-neutral-surface" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-surface" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-neutral-surface" />
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {!listQuery.isPending && items.length > 0 ? (
        <ul className="space-y-3">
          {items.map((space) => (
            <li key={space.id}>
              <Link
                href={spaceDetailPath(space)}
                className="flex items-center gap-3 rounded-xl transition-colors hover:bg-neutral-surface/80"
              >
                <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-neutral-surface">
                  {space.imageUrl ? (
                    <Image
                      src={space.imageUrl}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  ) : (
                    <MarketingThumbnail
                      seed={`space-${space.id}`}
                      className="size-12 rounded-xl"
                      sizes="48px"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-neutral-black">
                    {space.name}
                  </p>
                  <p className="truncate text-xs text-neutral-secondary">
                    {spaceRailMeta(space)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {!listQuery.isPending && !listQuery.isError && items.length === 0 ? (
        <p className="text-xs text-neutral-secondary">
          No spaces to show right now. Browse Discover to find one.
        </p>
      ) : null}
    </section>
  );
});