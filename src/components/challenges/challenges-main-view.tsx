"use client";

import { useSearchParams } from "next/navigation";

import { useRewardsBadgesQuery } from "@/app/rewards/api-requests";
import { ChallengesBadgesTab } from "@/components/challenges/challenges-badges-tab";
import { ChallengesChallengesTab } from "@/components/challenges/challenges-challenges-tab";
import { ChallengesLeaderboardTab } from "@/components/challenges/challenges-leaderboard-tab";
import { ChallengesModals } from "@/components/challenges/challenges-modals";
import { ChallengesPageHeader } from "@/components/challenges/challenges-page-chrome";
import { useChallengesStats } from "@/components/challenges/use-challenges-stats";
import {
  parseChallengesTab,
  parseLeaderboardRange,
} from "@/lib/challenges-data";

export function ChallengesMainView() {
  const searchParams = useSearchParams();
  const { stats, isLoading, isError, daily } = useChallengesStats();
  const badgesQuery = useRewardsBadgesQuery();
  const tab = parseChallengesTab(searchParams.get("tab"));
  const range = parseLeaderboardRange(searchParams.get("range"));

  const earnedCount =
    badgesQuery.data?.filter((b) => b.state === "earned").length ?? 0;
  const monthLabel = stats.monthLabel ?? "this month";
  const badgesSubline = `${earnedCount} earned • ${monthLabel} in progress`;

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      {isError ? (
        <p className="mt-4 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          Could not load your challenges right now. Try refreshing the page.
        </p>
      ) : null}

      <ChallengesPageHeader
        stats={stats}
        activeTab={tab}
        badgesSubline={tab === "badges" ? badgesSubline : undefined}
      />

      {isLoading ? (
        <p className="mt-8 text-center text-sm text-neutral-secondary">
          Loading your challenges…
        </p>
      ) : null}

      {tab === "challenges" && !isLoading ? (
        <ChallengesChallengesTab
          stats={stats}
          dailyEnabled={daily?.enabled ?? true}
          dailyAllDone={daily?.allDone === true}
          bonusPoints={daily?.bonusPoints ?? 50}
        />
      ) : null}
      {tab === "leaderboard" && !isLoading ? (
        <ChallengesLeaderboardTab stats={stats} range={range} />
      ) : null}
      {tab === "badges" && !isLoading ? (
        <ChallengesBadgesTab />
      ) : null}

      <ChallengesModals stats={stats} daily={daily} />
    </div>
  );
}