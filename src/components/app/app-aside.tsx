"use client";

import * as React from "react";

import { AppAsideFeedBlocks } from "@/components/app/app-aside-feed-blocks";
import { AsideSearch } from "@/components/app/aside-search";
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
        "flex h-fit w-full shrink-0 flex-col gap-4 bg-neutral-background py-4",
        shellGutter
          ? "min-[1001px]:rounded-[20px]"
          : "min-[1001px]:border-l min-[1001px]:border-neutral-border",
        className
      )}
    >
      <AsideSearch />
      <AppAsideFeedBlocks />
    </aside>
  );
});
