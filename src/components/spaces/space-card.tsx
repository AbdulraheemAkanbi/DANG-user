"use client";

import * as React from "react";
import Link from "next/link";

import { SpaceCoverPlaceholder } from "@/components/spaces/space-cover-placeholder";
import { SpaceModeratorAvatarStack } from "@/components/spaces/space-moderator-avatar-stack";
import { Button } from "@/components/ui/button";
import type { SpaceListItem } from "@/lib/spaces-data";
import { spaceDetailPath, spacePrimaryCtaLabel } from "@/lib/spaces/normalize";
import { cn } from "@/lib/utils";

type SpaceCardProps = {
  space: SpaceListItem;
  className?: string;
};

export const SpaceCard = React.memo(function SpaceCard({
  space,
  className,
}: SpaceCardProps) {
  const ctaLabel = spacePrimaryCtaLabel(space);

  return (
    <article
      className={cn(
        "dang-surface flex flex-col overflow-hidden bg-neutral-white",
        className
      )}
    >
      <Link
        href={spaceDetailPath(space)}
        className="block overflow-hidden"
        tabIndex={-1}
        aria-hidden
      >
        <SpaceCoverPlaceholder seed={space.id} imageUrl={space.imageUrl} />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link
          href={spaceDetailPath(space)}
          className="text-base font-bold text-neutral-black hover:underline"
        >
          {space.name}
        </Link>
        <p className="mt-0.5 text-xs text-neutral-placeholder">
          {space.memberCount}
        </p>
        <p className="mt-0.5 text-xs text-neutral-secondary">
          {space.category}
        </p>
        <SpaceModeratorAvatarStack
          moderators={space.moderators}
          className="mt-3"
        />
        <Button
          asChild
          variant="brand"
          size="sm"
          className="mt-4 h-10 w-full rounded-full"
        >
          <Link href={spaceDetailPath(space)}>{ctaLabel}</Link>
        </Button>
      </div>
    </article>
  );
});