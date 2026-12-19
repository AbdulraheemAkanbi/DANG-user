"use client";

import * as React from "react";

import { AsideSearch } from "@/components/app/aside-search";
import { AsideSistersNearYou } from "@/components/app/aside-sisters-near-you";
import { AsideStreak } from "@/components/app/aside-streak";
import { AsideTrending } from "@/components/app/aside-trending";
import { AsideUpcomingEvent } from "@/components/app/aside-upcoming-event";
import { cn } from "@/lib/utils";

export const AppAside = React.memo(function AppAside({
  className,
  shellGutter = false,
}: {
  className?: string;
  shellGutter?: boolean;
}) {
  return (
    <aside
      className={cn(
        "hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto bg-neutral-background py-4 xl:flex",
        shellGutter
          ? "rounded-[20px]"
          : "border-l border-neutral-border",
        className
      )}
    >
      <AsideSearch />
      <AsideStreak />
      <AsideTrending />
      <AsideSistersNearYou />
      <AsideUpcomingEvent />
    </aside>
  );
});
