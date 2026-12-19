"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useJourneyTodayQuery } from "@/app/journey/api-requests";
import type { ChallengesTabId, UserChallengesStats } from "@/lib/challenges-data";
import { parseChallengesDemo } from "@/lib/challenges-data";
import { CHALLENGES_TABS } from "@/lib/challenges-data";
import { cn } from "@/lib/utils";

const TAB_LABELS: Record<ChallengesTabId, string> = {
  challenges: "Challenges",
  leaderboard: "Leaderboard",
  badges: "Badges",
};

function buildTabHref(tab: ChallengesTabId, params: URLSearchParams) {
  const next = new URLSearchParams(params.toString());
  if (tab === "challenges") next.delete("tab");
  else next.set("tab", tab);
  const q = next.toString();
  return q ? `/challenges?${q}` : "/challenges";
}

type ChallengesPageHeaderProps = {
  stats: UserChallengesStats;
  subtitle?: string;
  showTabs?: boolean;
  activeTab?: ChallengesTabId;
  badgesSubline?: string;
};

export const ChallengesPageHeader = React.memo(function ChallengesPageHeader({
  stats,
  subtitle,
  showTabs = true,
  activeTab = "challenges",
  badgesSubline,
}: ChallengesPageHeaderProps) {
  const searchParams = useSearchParams();
  const demo = parseChallengesDemo(searchParams.get("demo"));
  const journeyToday = useJourneyTodayQuery(demo === "default");
  const apiStreak =
    demo === "default" ? journeyToday.data?.streak.current : undefined;
  const displayStreak = apiStreak ?? stats.streak;
  const greeting = subtitle ?? `Hello Amy 👋 • ${stats.greetingDate}`;

  return (
    <header className="pt-2 sm:pt-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-black sm:text-3xl">
            Challenges
          </h1>
          <p className="mt-1 text-sm text-neutral-secondary">{greeting}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neutral-border bg-neutral-white px-3 py-1.5 text-sm font-bold text-neutral-black">
          {journeyToday.isPending && demo === "default" ? "…" : displayStreak}{" "}
          <span aria-hidden>🔥</span>
        </span>
      </div>

      {showTabs ? (
        <ChallengesTabBar
          activeTab={activeTab}
          badgesSubline={badgesSubline}
          className="mt-6"
          searchParams={searchParams}
        />
      ) : null}
    </header>
  );
});

type ChallengesTabBarProps = {
  activeTab: ChallengesTabId;
  searchParams: URLSearchParams;
  badgesSubline?: string;
  className?: string;
};

export const ChallengesTabBar = React.memo(function ChallengesTabBar({
  activeTab,
  searchParams,
  badgesSubline,
  className,
}: ChallengesTabBarProps) {
  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        className="flex justify-between mx-10 gap-8 border-b border-neutral-border sm:gap-12"
      >
        {CHALLENGES_TABS.map((id) => {
          const active = activeTab === id;
          return (
            <Link
              key={id}
              href={buildTabHref(id, searchParams)}
              role="tab"
              aria-selected={active}
              className={cn(
                "relative pb-3 text-sm font-medium transition-colors",
                active
                  ? "font-bold text-neutral-black"
                  : "text-neutral-placeholder hover:text-neutral-dark"
              )}
            >
              {TAB_LABELS[id]}
              {active ? (
                <span className="absolute bottom-0 left-0 right-0 mx-auto h-0.5 max-w-[88px] rounded-full bg-primary-500" />
              ) : null}
            </Link>
          );
        })}
      </div>
      {activeTab === "badges" && badgesSubline ? (
        <p className="mt-2 text-center text-xs text-neutral-secondary">
          {badgesSubline}
        </p>
      ) : null}
    </div>
  );
});