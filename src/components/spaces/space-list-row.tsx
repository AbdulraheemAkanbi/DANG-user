"use client";

import * as React from "react";
import Link from "next/link";

import { SpaceCoverPlaceholder } from "@/components/spaces/space-cover-placeholder";
import { SpaceModeratorAvatarStack } from "@/components/spaces/space-moderator-avatar-stack";
import { Button } from "@/components/ui/button";
import type { SpaceListItem } from "@/lib/spaces-data";
import { spaceDetailPath, spacePrimaryCtaLabel } from "@/lib/spaces/normalize";
import { cn } from "@/lib/utils";

type SpaceListRowProps = {
  space: SpaceListItem;
  className?: string;
};

export const SpaceListRow = React.memo(function SpaceListRow({
  space,
  className,
}: SpaceListRowProps) {
  const ctaLabel = spacePrimaryCtaLabel(space);

  return (
    <article
      className={cn(
        "dang-surface flex flex-row items-center gap-3 bg-neutral-white p-3 sm:gap-4 sm:p-4",
        className
      )}
    >
      <Link
        href={spaceDetailPath(space)}
        className="block h-[72px] w-[88px] shrink-0 overflow-hidden rounded-xl sm:h-[88px] sm:w-[140px]"
      >
        <SpaceCoverPlaceholder
          seed={space.id}
          imageUrl={space.imageUrl}
          className="h-full rounded-xl"
          compact
        />
      </Link>

      <div className="min-w-0 flex-1">
        <Link
          href={spaceDetailPath(space)}
          className="text-base font-bold text-neutral-black hover:underline"
        >
          {space.name}
        </Link>
        <p className="mt-0.5 text-xs text-neutral-placeholder">
          {space.memberCount}
        </p>
        <p className="text-xs text-neutral-secondary">{space.category}</p>
        <SpaceModeratorAvatarStack
          moderators={space.moderators}
          className="mt-1.5 hidden min-[400px]:flex sm:mt-2"
        />
      </div>

      <Button
        asChild
        variant="brand"
        size="sm"
        className="h-9 shrink-0 rounded-full px-3 text-xs sm:h-10 sm:min-w-[120px] sm:px-4 sm:text-sm"
      >
        <Link href={spaceDetailPath(space)}>{ctaLabel}</Link>
      </Button>
    </article>
  );
});