"use client";

import { usePathname, useSearchParams } from "next/navigation";

import { useRewardsLeaderboardPreviewQuery } from "@/app/rewards/api-requests";
import { ChallengesAside } from "@/components/challenges/challenges-aside-panels";
import { useChallengesStats } from "@/components/challenges/use-challenges-stats";
import type { LeaderboardEntry } from "@/lib/challenges-data";
import {
  parseChallengesTab,
  parseLeaderboardRange,
} from "@/lib/challenges-data";

export function ChallengesAsideConnected() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isChallengesRoute = pathname.startsWith("/challenges");

  const { stats } = useChallengesStats();
  const preview = useRewardsLeaderboardPreviewQuery(
    "month",
    isChallengesRoute,
    stats.monthLabel ?? "this month",
  );

  if (!isChallengesRoute) return null;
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

  const monthPreview: LeaderboardEntry[] = (preview.data?.items ?? []).filter(
    (e) => !e.isYou,
  ).slice(0, 3);

  return (
    <aside className="hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto py-4 xl:flex">
      <ChallengesAside
        stats={stats}
        tab={tab}
        range={range}
        searchQuery={query}
        variant={variant}
        monthLeaderboardPreview={monthPreview}
        monthLeaderboardYou={preview.data?.you ?? undefined}
        monthLeaderboardLoading={preview.isPending}
        useApiLeaderboardOnly
      />
    </aside>
  );
}