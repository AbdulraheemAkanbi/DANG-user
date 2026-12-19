"use client";

import * as React from "react";

import { Avatar } from "@/components/ui/avatar";
import { WHO_TO_FOLLOW_RAIL } from "@/lib/sisters-data";
import { cn } from "@/lib/utils";

type AsideWhoToFollowProps = {
  className?: string;
};

export const AsideWhoToFollow = React.memo(function AsideWhoToFollow({
  className,
}: AsideWhoToFollowProps) {
  return (
    <section className={cn("dang-surface w-full bg-neutral-white p-4", className)}>
      <h2 className="text-sm font-bold text-neutral-black">Who to follow</h2>
      <ul className="mt-3 space-y-4">
        {WHO_TO_FOLLOW_RAIL.map((person) => (
          <li
            key={person.id}
            className="flex items-start gap-3 border-b border-neutral-border/60 pb-4 last:border-b-0 last:pb-0"
          >
            <Avatar
              initials={person.initials}
              color={person.color}
              size="lg"
              className="size-12 text-base"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-neutral-black">
                {person.name}
              </p>
              <p className="truncate text-xs text-neutral-placeholder">
                {person.handle}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-neutral-secondary">
                {person.bio}
              </p>
            </div>
            <button
              type="button"
              className="h-9 shrink-0 rounded-full bg-neutral-black px-4 text-xs font-bold text-white transition-opacity hover:opacity-90"
            >
              Follow
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-3 text-sm font-medium text-primary-500 hover:text-primary-600"
      >
        see more
      </button>
    </section>
  );
});