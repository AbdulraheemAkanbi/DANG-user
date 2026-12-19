"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";

import { ChallengesBadgesTab } from "@/components/challenges/challenges-badges-tab";
import { ChallengesChallengesTab } from "@/components/challenges/challenges-challenges-tab";
import { ChallengesLeaderboardTab } from "@/components/challenges/challenges-leaderboard-tab";
import { ChallengesModals } from "@/components/challenges/challenges-modals";
import { ChallengesPageHeader } from "@/components/challenges/challenges-page-chrome";
import { useChallengesUi } from "@/components/challenges/challenges-context";
import {
  getUserStats,
  parseChallengesDemo,
  parseChallengesTab,
  parseLeaderboardRange,
} from "@/lib/challenges-data";

export function ChallengesMainView() {
  const searchParams = useSearchParams();
  const demo = parseChallengesDemo(searchParams.get("demo"));
  const stats = getUserStats(demo);
  const tab = parseChallengesTab(searchParams.get("tab"));
  const range = parseLeaderboardRange(searchParams.get("range"));
  const query = searchParams.toString();
  const { openCompleteModal, setCompleteModalOpen } = useChallengesUi();

  React.useEffect(() => {
    if (demo === "complete") openCompleteModal();
    else setCompleteModalOpen(false);
  }, [demo, openCompleteModal, setCompleteModalOpen]);

  const earnedCount = 4;
  const badgesSubline = `${earnedCount} earned • July in progress`;

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      <ChallengesPageHeader
        stats={stats}
        activeTab={tab}
        badgesSubline={tab === "badges" ? badgesSubline : undefined}
      />

      {tab === "challenges" ? (
        <ChallengesChallengesTab stats={stats} demoQuery={query} />
      ) : null}
      {tab === "leaderboard" ? (
        <ChallengesLeaderboardTab stats={stats} range={range} />
      ) : null}
      {tab === "badges" ? <ChallengesBadgesTab demoQuery={query} /> : null}

      <ChallengesModals />
    </div>
  );
}