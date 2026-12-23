"use client";

import * as React from "react";
import Link from "next/link";
import { Flame } from "lucide-react";

import { LeaderboardRow } from "@/components/challenges/leaderboard-row";
import { ChallengesProgressBar } from "@/components/challenges/challenges-progress-bar";
import type {
  ChallengesTabId,
  LeaderboardEntry,
  LeaderboardRange,
  UserChallengesStats,
} from "@/lib/challenges-data";
import { streakEndedCopy } from "@/lib/challenges/streak-ended-copy";
import { WEEKDAYS, getYourLeaderboardRow } from "@/lib/challenges-data";
import { cn } from "@/lib/utils";

export const ChallengesAsidePointsCard = React.memo(
  function ChallengesAsidePointsCard({
    stats,
    href = "/challenges/points",
  }: {
    stats: UserChallengesStats;
    href?: string;
  }) {
    return (
      <Link
        href={href}
        className="block w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#5B6FD4] via-[#6660E0] to-[#4A5CC4] p-4 text-white shadow-sm transition-opacity hover:opacity-95 sm:p-5"
      >
        <p className="text-[10px] font-bold uppercase tracking-wider text-white/80">
          Your points
        </p>
        <p className="mt-2 text-3xl font-bold tabular-nums">
          {stats.allTimePoints.toLocaleString()}
        </p>
        <p className="mt-2 text-xs text-white/85">
          {stats.pointsCardLine} • {stats.pointsCardSub}
        </p>
        <span className="mt-3 inline-block text-xs font-semibold text-white/90">
          How points work →
        </span>
      </Link>
    );
  }
);

export const ChallengesAsideStreakCard = React.memo(
  function ChallengesAsideStreakCard({ stats }: { stats: UserChallengesStats }) {
    const daysFilled =
      stats.streak === 0 && stats.showStreakLost
        ? 0
        : stats.streak >= 7
          ? 7
          : stats.streak;
    const streakLostAside = stats.showStreakLost
      ? streakEndedCopy(stats.streakEndedMessage)
      : null;

    return (
      <section className="dang-surface w-full bg-neutral-white p-4">
        {streakLostAside ? (
          <>
            <p className="flex items-center gap-2 text-sm font-bold text-neutral-black">
              <Flame className="size-4 text-neutral-placeholder" />
              Streak reset
            </p>
            <p className="mt-1 text-xs text-neutral-secondary">
              {streakLostAside.asideDetail}
            </p>
          </>
        ) : (
          <>
            <p className="flex items-center gap-2 text-sm font-bold text-neutral-black">
              <Flame className="size-4 text-orange-500" />
              {stats.streak} day streak
            </p>
            <p className="mt-1 text-xs text-neutral-secondary">
              {stats.streak <= 1
                ? "Check in tomorrow to keep it"
                : "Check in tomorrow to keep it"}
            </p>
          </>
        )}
        <WeekdayDots filled={daysFilled} />
      </section>
    );
  }
);

function WeekdayDots({ filled }: { filled: number }) {
  return (
    <Template className="mt-4 flex justify-between gap-1">
      {WEEKDAYS.map((label, i) => {
        const done = i < filled;
        return (
          <div key={`${label}-${i}`} className="flex flex-col items-center gap-1">
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-full text-xs font-bold",
                done
                  ? "bg-amber-400 text-white"
                  : "border border-neutral-border bg-neutral-white text-neutral-placeholder"
              )}
            >
              {done ? "✓" : ""}
            </span>
            <span className="text-[10px] text-neutral-placeholder">{label}</span>
          </div>
        );
      })}
    </Template>
  );
}

function Template({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={className}>{children}</div>;
}

export const ChallengesAsideTopMonth = React.memo(function ChallengesAsideTopMonth({
  stats,
  searchQuery,
  preview,
  youRow,
  loading,
  apiOnly,
}: {
  stats: UserChallengesStats;
  searchQuery?: string;
  preview?: LeaderboardEntry[];
  youRow?: LeaderboardEntry;
  loading?: boolean;
  apiOnly?: boolean;
}) {
  const you = youRow ?? getYourLeaderboardRow(stats, "month");
  const href = searchQuery
    ? `/challenges?${searchQuery}&tab=leaderboard`
    : "/challenges?tab=leaderboard";
  const rows = preview ?? [];
  const empty = Boolean(apiOnly && !loading && rows.length === 0);

  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-neutral-black">Top this month</h2>
        <Link
          href={href}
          className="text-xs font-semibold text-primary-500 hover:text-primary-600"
        >
          Full board
        </Link>
      </div>
      {loading ? (
        <p className="mt-3 text-xs text-neutral-secondary">Loading…</p>
      ) : null}
      {empty ? (
        <p className="mt-3 text-xs text-neutral-secondary">
          No rankings yet this month.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {rows.map((e) => (
            <li key={e.id}>
              <LeaderboardRow
                entry={e}
                variant="compact"
                showTrophy={e.rank === 1}
                className="border-0 bg-transparent px-0 py-2"
              />
            </li>
          ))}
          <li>
            <LeaderboardRow entry={you} variant="you" className="border-0" />
          </li>
        </ul>
      )}
    </section>
  );
});

export const ChallengesAsideJulyBadge = React.memo(function ChallengesAsideJulyBadge({
  stats,
  onAllBadges,
}: {
  stats: UserChallengesStats;
  onAllBadges?: () => void;
}) {
  const pct = (stats.julyBadgeCurrent / stats.julyBadgeTotal) * 100;
  const remaining = stats.julyBadgeTotal - stats.julyBadgeCurrent;

  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-neutral-black">
          {stats.monthLabel ?? "Monthly"} badge
        </h2>
        {onAllBadges ? (
          <button
            type="button"
            onClick={onAllBadges}
            className="text-xs font-semibold text-primary-500 hover:text-primary-600"
          >
            All badges
          </button>
        ) : (
          <Link
            href="/challenges?tab=badges"
            className="text-xs font-semibold text-primary-500 hover:text-primary-600"
          >
            All badges
          </Link>
        )}
      </div>
      <div className="mt-3 flex gap-3">
        <span className="flex size-12 items-center justify-center rounded-xl bg-yellow-50 text-2xl">
          {stats.badgeEmoji ?? "🌻"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-neutral-black">
            {stats.badgeTitle ?? "Monthly badge"}
          </p>
          <p className="text-xs text-neutral-secondary">
            {stats.julyBadgeCurrent} of {stats.julyBadgeTotal} challenges
          </p>
          <ChallengesProgressBar
            value={pct}
            variant="gold"
            className="mt-2"
          />
        </div>
      </div>
      <p className="mt-3 text-xs text-neutral-secondary">
        {remaining} more to earn it.
        {stats.julyDaysLeft > 0
          ? ` ${stats.julyDaysLeft} days left in ${stats.monthLabel ?? "this month"}.`
          : null}
      </p>
    </section>
  );
});

export const ChallengesAsideYourPosition = React.memo(
  function ChallengesAsideYourPosition({
    stats,
    range = "month",
  }: {
    stats: UserChallengesStats;
    range?: LeaderboardRange;
  }) {
    const rank = range === "all" ? stats.allTimeRank : stats.monthRank;
    const total = range === "all" ? stats.allTimeTotal : stats.monthTotal;
    const points = range === "all" ? stats.allTimePoints : stats.monthPoints;
    const period =
      range === "all"
        ? "all time"
        : `in ${stats.monthLabel ?? "this month"}`;

    return (
      <section className="dang-surface w-full bg-neutral-white p-4 sm:p-5">
        <h2 className="text-sm font-bold text-neutral-black">Your position</h2>
        <div className="mt-3 flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary-100 text-lg font-bold text-primary-600">
            {rank || "—"}
          </span>
          <div>
            <p className="text-lg font-bold text-neutral-black">
              {rank ? `${rank}th` : "Unranked"} of {total}
            </p>
            <p className="text-xs text-neutral-secondary">
              {points.toLocaleString()} Dang points earned {period}
            </p>
          </div>
        </div>
        {rank > 1 && range === "month" && stats.monthPointsToPass ? (
          <p className="mt-4 rounded-xl bg-primary-50 px-3 py-2 text-xs font-medium text-primary-700">
            📈 {stats.monthPointsToPass} more points puts you {rank - 1}
            {rank - 1 === 1 ? "st" : rank - 1 === 2 ? "nd" : rank - 1 === 3 ? "rd" : "th"}
          </p>
        ) : null}
        {rank > 1 && range === "all" ? (
          <p className="mt-4 rounded-xl bg-primary-50 px-3 py-2 text-xs font-medium text-primary-700">
            📈 348 more points puts you {rank - 1}th
          </p>
        ) : null}
      </section>
    );
  }
);

export function ChallengesAside({
  stats,
  tab,
  range = "month",
  searchQuery,
  variant = "default",
  monthLeaderboardPreview,
  monthLeaderboardYou,
  monthLeaderboardLoading,
  useApiLeaderboardOnly,
}: {
  stats: UserChallengesStats;
  tab: ChallengesTabId;
  range?: LeaderboardRange;
  searchQuery?: string;
  variant?: "default" | "how-it-works" | "points";
  monthLeaderboardPreview?: LeaderboardEntry[];
  monthLeaderboardYou?: LeaderboardEntry;
  monthLeaderboardLoading?: boolean;
  useApiLeaderboardOnly?: boolean;
}) {
  const showPosition =
    tab === "leaderboard" &&
    variant === "default" &&
    (range === "month" ? stats.monthRank > 0 : stats.allTimeRank > 0);

  return (
    <>
      {showPosition ? (
        <ChallengesAsideYourPosition stats={stats} range={range} />
      ) : null}
      <ChallengesAsideStreakCard stats={stats} />
      {variant !== "points" ? (
        <ChallengesAsidePointsCard stats={stats} />
      ) : null}
      {variant === "how-it-works" ? (
        <AsideAlsoReadingInline />
      ) : (
        <ChallengesAsideTopMonth
          stats={stats}
          searchQuery={searchQuery}
          preview={monthLeaderboardPreview}
          youRow={monthLeaderboardYou}
          loading={monthLeaderboardLoading}
          apiOnly={useApiLeaderboardOnly}
        />
      )}
      <ChallengesAsideJulyBadge stats={stats} />
    </>
  );
}

function AsideAlsoReadingInline() {
  const links = [
    { href: "/challenges/points", icon: "⭐", title: "How points work", hint: "What earns points and the daily caps" },
    { href: "/challenges?tab=leaderboard", icon: "🏆", title: "How the leaderboard works", hint: "How places are decided and when it resets" },
    { href: "/challenges?tab=badges", icon: "🌻", title: "Monthly badges", hint: "What each month needs" },
  ] as const;
  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <h2 className="text-sm font-bold text-neutral-black">Also worth reading</h2>
      <ul className="mt-3 space-y-1">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-neutral-surface"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-neutral-surface text-lg">
                {item.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{item.title}</span>
                <span className="block text-xs text-neutral-secondary">{item.hint}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}