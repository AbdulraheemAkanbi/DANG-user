"use client";

import * as React from "react";

import { useAuthSession } from "@/app/signin/request";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { SpaceMember } from "@/lib/spaces-data";
import { cn } from "@/lib/utils";

type SpaceMemberRowProps = {
  member: SpaceMember;
  className?: string;
};

export const SpaceMemberRow = React.memo(function SpaceMemberRow({
  member,
  className,
}: SpaceMemberRowProps) {
  const { data: session } = useAuthSession();
  const isSelf = Boolean(session?.id && member.id === session.id);

  return (
    <div className={cn("flex items-start gap-3 py-3", className)}>
      <Avatar
        initials={member.initials}
        color={member.color}
        src={member.avatarUrl}
        size="md"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-neutral-black">
          {member.name}
        </p>
        <p className="truncate text-xs text-neutral-placeholder">
          {member.handle}
        </p>
        {member.bio ? (
          <p className="mt-1 line-clamp-2 text-xs text-neutral-secondary">
            {member.bio}
          </p>
        ) : null}
      </div>
      {isSelf ? (
        <span className="shrink-0 px-2 text-xs font-semibold text-neutral-placeholder">
          You
        </span>
      ) : (
        <Button
          variant="default"
          size="sm"
          className="h-8 shrink-0 rounded-full px-4 text-xs"
        >
          Follow
        </Button>
      )}
    </div>
  );
});