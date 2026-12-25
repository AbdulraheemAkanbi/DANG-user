"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";

import { useSpacesListQuery } from "@/app/spaces/api-requests";
import { getHomeFeedTab } from "@/lib/home-feed-tab";
import { HUB_HORIZONTAL_RAIL_SNAP } from "@/components/feed/hub-layout";
import { HubSectionHeader } from "@/components/feed/hub-section-header";
import type { SpaceListItem } from "@/lib/spaces-data";
import {
  hubSpaceGradientForSpace,
  hubSpaceIconForCategory,
} from "@/lib/spaces/hub-tile-gradients";
import { spaceDetailPath } from "@/lib/spaces/normalize";
import { cn } from "@/lib/utils";

const HUB_SPACES_PAGE_SIZE = 5;

const HUB_SPACE_TILE_CLASS =
  "w-[169px] max-w-[min(169px,calc(100vw-2.5rem))] shrink-0 snap-start";

export const HubYourSpaces = React.memo(function HubYourSpaces() {
  const listQuery = useSpacesListQuery({
    tab: "mine",
    page: 1,
    pageSize: HUB_SPACES_PAGE_SIZE,
  });

  const spaces = listQuery.data?.spaces ?? [];

  React.useEffect(() => {
    if (!listQuery.isFetched) return;
    if (getHomeFeedTab() !== "hub") return;
    window.dispatchEvent(new Event("resize"));
  }, [listQuery.isFetched, spaces.length]);

  if (!listQuery.isFetched) {
    return null;
  }

  if (listQuery.isError || spaces.length === 0) {
    return null;
  }

  return (
    <section>
      <HubSectionHeader
        title="Your spaces"
        seeAllHref="/spaces?tab=mine"
      />
      <div className={HUB_HORIZONTAL_RAIL_SNAP}>
        {spaces.map((space) => (
          <HubSpaceTile key={space.id} space={space} />
        ))}
      </div>
    </section>
  );
});

function hubSpaceActivityLabel(memberCount: string): string {
  const trimmed = memberCount.trim();
  if (!trimmed) return "0 active";
  if (/active/i.test(trimmed)) {
    return trimmed.replace(/^[•\s]*/, "");
  }
  const countMatch = trimmed.match(/^([\d,.]+[kKmM]?)/);
  if (countMatch) return `${countMatch[1]} active`;
  return trimmed.replace(/\s*members?\s*$/i, " active");
}

function HubSpaceTile({ space }: { space: SpaceListItem }) {
  const gradient = hubSpaceGradientForSpace(space);
  const Icon = hubSpaceIconForCategory(space.category);
  const activityLabel = hubSpaceActivityLabel(space.memberCount);

  return (
    <Link
      href={spaceDetailPath(space)}
      className={cn(
        HUB_SPACE_TILE_CLASS,
        "dang-surface relative flex aspect-square flex-col justify-between overflow-hidden p-3.5 text-left text-white transition-opacity hover:opacity-95",
      )}
    >
      <div className={cn("absolute inset-0", gradient)} aria-hidden />
      {space.imageUrl ? (
        <>
          <Image
            src={space.imageUrl}
            alt=""
            fill
            className="object-cover opacity-40"
            sizes="169px"
          />
          <div className="absolute inset-0 bg-black/20" aria-hidden />
        </>
      ) : null}

      <span className="relative z-[1] inline-flex size-9 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
        <Icon className="size-[18px] text-white" strokeWidth={1.75} aria-hidden />
      </span>

      <div className="relative z-[1]">
        <span className="line-clamp-2 block text-sm font-bold leading-tight">
          {space.name}
        </span>
        <span className="mt-2 flex items-center gap-1.5 text-xs font-medium text-white/95">
          <span
            className="size-1.5 shrink-0 rounded-full bg-emerald-400"
            aria-hidden
          />
          {activityLabel}
        </span>
      </div>
    </Link>
  );
}