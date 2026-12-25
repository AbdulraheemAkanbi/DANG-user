"use client";

import * as React from "react";

import { AppAsideFeedBlocks } from "@/components/app/app-aside-feed-blocks";
import { AsideSearch } from "@/components/app/aside-search";

type AppAsideFeedFallbackProps = {
  /** Skip search when parent already renders it (e.g. PostThreadAside). */
  includeSearch?: boolean;
};

export const AppAsideFeedFallback = React.memo(function AppAsideFeedFallback({
  includeSearch = true,
}: AppAsideFeedFallbackProps) {
  return (
    <>
      {includeSearch ? <AsideSearch /> : null}
      <AppAsideFeedBlocks />
    </>
  );
});

/** Standard right-rail surface for in-page / thread asides. */
export const asideRailSurfaceClassName =
  "flex w-full flex-col gap-4 rounded-[20px] bg-neutral-background py-4";