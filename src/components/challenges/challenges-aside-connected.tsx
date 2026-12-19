"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { ChallengesAside } from "@/components/challenges/challenges-aside-panels";
import {
  getUserStats,
  parseChallengesDemo,
  parseChallengesTab,
  parseLeaderboardRange,
} from "@/lib/challenges-data";

export function ChallengesAsideConnected() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (!pathname.startsWith("/challenges")) return null;

  const demo = parseChallengesDemo(searchParams.get("demo"));
  const stats = getUserStats(demo);
  const tab =
    pathname === "/challenges/how-it-works" ||
    pathname === "/challenges/points"
      ? "challenges"
      : parseChallengesTab(searchParams.get("tab"));
  const range = parseLeaderboardRange(searchParams.get("range"));
  const query = searchParams.toString();
  const variant =
    pathname === "/challenges/how-it-works"
      ? "how-it-works"
      : pathname === "/challenges/points"
        ? "points"
        : "default";

  return (
    <aside className="hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto py-4 xl:flex">
      <ChallengesAside
        stats={stats}
        tab={tab}
        range={range}
        searchQuery={query}
        variant={variant}
      />
    </aside>
  );
}