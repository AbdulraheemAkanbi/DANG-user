"use client";

import * as React from "react";

import { Avatar } from "@/components/ui/avatar";
import type { SpaceMember } from "@/lib/spaces-data";
import { cn } from "@/lib/utils";

type SpaceModeratorAvatarStackProps = {
  moderators?: SpaceMember[];
  className?: string;
  size?: "sm" | "md";
};

export const SpaceModeratorAvatarStack = React.memo(
  function SpaceModeratorAvatarStack({
    moderators,
    className,
    size = "sm",
  }: SpaceModeratorAvatarStackProps) {
    const preview = (moderators ?? [])
      .filter((m) => m.id && m.name && m.name !== "Moderator")
      .slice(0, 3);
    if (preview.length === 0) return null;

    const dim = size === "sm" ? "size-7 text-[10px]" : "size-9 text-xs"

    return (
      <div className={cn("flex items-center", className)}>
        {preview.map((m, i) => (
          <Avatar
            key={m.id}
            initials={m.initials}
            color={m.color}
            src={m.avatarUrl}
            size={size === "sm" ? "sm" : "md"}
            className={cn(dim, i > 0 && "-ml-2 ring-2 ring-neutral-white")}
          />
        ))}
      </div>
    );
  },
);