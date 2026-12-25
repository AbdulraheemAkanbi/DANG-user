"use client";

import * as React from "react";

import { AsideSistersNearYou } from "@/components/app/aside-sisters-near-you";
import { AsideStreak } from "@/components/app/aside-streak";
import { AsideTrending } from "@/components/app/aside-trending";
import { AsideUpcomingEvent } from "@/components/app/aside-upcoming-event";

/** Home feed right column widgets (no search). */
export const AppAsideFeedBlocks = React.memo(function AppAsideFeedBlocks() {
  return (
    <>
      <AsideStreak />
      <AsideTrending />
      <AsideSistersNearYou />
      <AsideUpcomingEvent />
    </>
  );
});