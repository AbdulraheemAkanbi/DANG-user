"use client";

import * as React from "react";
import { Bell, Share2 } from "lucide-react";

import { SpaceCoverPlaceholder } from "@/components/spaces/space-cover-placeholder";
import { SpaceHeroMenu } from "@/components/spaces/space-hero-menu";
import { SpaceModeratorAvatarStack } from "@/components/spaces/space-moderator-avatar-stack";
import { Button } from "@/components/ui/button";
import { useShareSheet } from "@/components/share/use-share-sheet";
import { spaceDetailPath } from "@/lib/spaces/normalize";
import type { SpaceDetail } from "@/lib/spaces-data";

type SpaceHeroProps = {
  space: SpaceDetail;
  joined: boolean;
  joinLabel?: string;
  onJoinClick: () => void;
  onExitClick?: () => void;
};

export const SpaceHero = React.memo(function SpaceHero({
  space,
  joined,
  joinLabel,
  onJoinClick,
  onExitClick,
}: SpaceHeroProps) {
  const { openShare, shareDialog } = useShareSheet();
  const primaryJoinLabel =
    joinLabel
    ?? (space.spaceType === "circle" && space.isPrivate
      ? "Request access"
      : "Join Space");
  return (
    <header className="overflow-hidden border-b border-neutral-border bg-neutral-white">
      <SpaceCoverPlaceholder
        seed={space.id}
        imageUrl={space.imageUrl}
        className="h-[140px] sm:h-[180px]"
      />
      <div className="px-4 pb-4 sm:px-5">
        <h1 className="text-xl font-bold text-neutral-black sm:text-2xl">
          {space.name}
        </h1>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-neutral-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary-500" />
            {space.category}
          </span>
        </div>
        <p className="mt-2 max-w-xl text-sm text-neutral-secondary">
          {space.tagline}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SpaceModeratorAvatarStack moderators={space.moderators} />
            <p className="text-xs font-medium text-neutral-secondary">
              {space.memberCount}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border text-neutral-dark hover:bg-neutral-surface"
              aria-label="Notifications"
            >
              <Bell className="size-4" />
            </button>
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border text-neutral-dark hover:bg-neutral-surface"
              aria-label="Share"
              onClick={() =>
                openShare({
                  title: space.name,
                  sharePath: spaceDetailPath(space),
                  description: space.tagline,
                  sheetTitle: "Share Space",
                })
              }
            >
              <Share2 className="size-4" />
            </button>
            {joined && onExitClick ? (
              <SpaceHeroMenu onExit={onExitClick} />
            ) : null}
            {!joined && !space.applicationPending ? (
              <Button
                variant="brand"
                size="sm"
                className="rounded-full px-6"
                onClick={onJoinClick}
              >
                {primaryJoinLabel}
              </Button>
            ) : null}
          </div>
        </div>
      </div>
      {shareDialog}
    </header>
  );
});