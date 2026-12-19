"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";

import { LeaderboardRow } from "@/components/challenges/leaderboard-row";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type {
  LeaderboardRange,
  UserChallengesStats,
} from "@/lib/challenges-data";
import {
  MONTH_LEADERBOARD_REST,
  PODIUM_ALL_TIME,
  RANGE_LABELS,
  TOP_MONTH_LEADERBOARD,
  TOP_TEN_ALL_TIME,
  getYourLeaderboardRow,
} from "@/lib/challenges-data";
import { cn } from "@/lib/utils";

type ChallengesLeaderboardTabProps = {
  stats: UserChallengesStats;
  range: LeaderboardRange;
};

export function ChallengesLeaderboardTab({
  stats,
  range,
}: ChallengesLeaderboardTabProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [rangeOpen, setRangeOpen] = React.useState(false);
  const you = getYourLeaderboardRow(stats, range);
  const isFirst = stats.monthRank === 1 && range === "month";

  function setRange(next: LeaderboardRange) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "leaderboard");
    if (next === "month") params.delete("range");
    else params.set("range", next);
    router.push(`/challenges?${params.toString()}`);
    setRangeOpen(false);
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <button
            type="button"
            onClick={() => setRangeOpen(!rangeOpen)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-border bg-neutral-white px-4 text-sm font-semibold"
          >
            {RANGE_LABELS[range].title}
            <ChevronDown className="size-4 text-neutral-placeholder" />
          </button>
          {rangeOpen ? (
            <ul className="absolute left-0 top-full z-20 mt-2 w-52 rounded-2xl border border-neutral-border bg-neutral-white p-2 shadow-lg">
              {(
                Object.keys(RANGE_LABELS) as LeaderboardRange[]
              ).map((key) => (
                <li key={key}>
                  <button
                    type="button"
                    className={cn(
                      "w-full rounded-xl px-3 py-2.5 text-left",
                      range === key ? "bg-primary-50" : "hover:bg-neutral-surface"
                    )}
                    onClick={() => setRange(key)}
                  >
                    <span
                      className={cn(
                        "block text-sm font-bold",
                        range === key
                          ? "text-primary-600"
                          : "text-neutral-black"
                      )}
                    >
                      {RANGE_LABELS[key].title}
                    </span>
                    <span
                      className={cn(
                        "block text-xs",
                        range === key
                          ? "text-primary-500"
                          : "text-neutral-secondary"
                      )}
                    >
                      {RANGE_LABELS[key].hint}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <p className="text-xs text-neutral-secondary">
          {range === "month" ? "Resets in 13 days" : "236 members ranked since launch"}
        </p>
      </div>

      {isFirst ? (
        <div className="mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 via-amber-400 to-yellow-500 p-6 text-white shadow-md">
          <div className="flex items-center gap-4">
            <Avatar initials="Y" color="#6660E0" size="lg" />
            <div>
              <h2 className="text-xl font-bold">You are first this month</h2>
              <p className="mt-1 text-sm text-white/90">
                {stats.monthPoints} points in July • 42 ahead of Amara
              </p>
              <span className="mt-3 inline-block rounded-full bg-black/20 px-3 py-1 text-xs font-semibold">
                ⏳ 13 days left to hold it
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {range === "all" ? (
        <>
          <Podium className="mt-8" />
          <p className="mt-6 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
            Your row
          </p>
          <LeaderboardRow entry={you} variant="you" className="mt-2" />
          <p className="mt-8 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
            Top ten
          </p>
          <ul className="mt-3 space-y-2">
            {TOP_TEN_ALL_TIME.map((e) => (
              <li key={e.id}>
                <LeaderboardRow
                  entry={e}
                  variant={
                    e.rank === 1
                      ? "gold"
                      : e.rank === 2
                        ? "silver"
                        : e.rank === 3
                          ? "bronze"
                          : "default"
                  }
                  showRankBadge={e.rank <= 3}
                />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          {!isFirst ? (
            <>
              <p className="mt-6 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
                Your row
              </p>
              <LeaderboardRow entry={you} variant="you" className="mt-2" />
            </>
          ) : null}
          <p className="mt-8 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
            {isFirst ? "Everyone else" : "Top ten"}
          </p>
          <ul className="mt-3 space-y-2">
            {(isFirst
              ? [
                  {
                    id: "m2b",
                    rank: 2,
                    name: "Amara Johnson",
                    initials: "A",
                    color: "#E8B4B8",
                    points: 270,
                    pointsLabel: "270 Dang points",
                    ordinal: "2nd",
                  },
                  ...MONTH_LEADERBOARD_REST,
                ]
              : [
                  ...TOP_MONTH_LEADERBOARD.map((e) => ({
                    ...e,
                    ordinal: `${e.rank}`,
                  })),
                  ...MONTH_LEADERBOARD_REST.slice(0, 7).map((e) => ({
                    ...e,
                    ordinal: `${e.rank}th`,
                  })),
                ]
            ).map((e) => (
              <li key={e.id}>
                <LeaderboardRow
                  entry={e}
                  variant={
                    e.rank === 1
                      ? "gold"
                      : e.rank === 2
                        ? "silver"
                        : e.rank === 3
                          ? "bronze"
                          : "default"
                  }
                  showRankBadge={e.rank <= 3}
                />
              </li>
            ))}
          </ul>
        </>
      )}

      <Button
        variant="outline"
        className="mt-6 h-11 w-full rounded-full border-neutral-border font-bold"
      >
        Load more
      </Button>
    </div>
  );
}

function Podium({ className }: { className?: string }) {
  const order = [PODIUM_ALL_TIME[2], PODIUM_ALL_TIME[0], PODIUM_ALL_TIME[1]];
  const heights = ["h-24", "h-36", "h-28"];
  const labels = ["3", "1", "2"];

  return (
    <div
      className={cn("flex items-end justify-center gap-4 px-4", className)}
    >
      {order.map((person, i) => (
        <div key={person.id} className="flex w-full flex-col items-center">
          <Avatar
            initials={person.initials}
            color={person.color}
            size="md"
            className="mb-2"
          />
          <p className="text-xs font-bold">{person.name}</p>
          <p className="text-[10px] text-neutral-secondary font-bold">
            {person.pointsLabel}
          </p>
          <div
            className={cn(
              "mt-2 flex w-full items-end justify-center rounded-t-xl bg-primary-500 pb-2 text-lg font-bold text-white",
              heights[i]
            )}
          >
            {labels[i]}
          </div>
          {i === 1 ? <span className="mt-1 text-xs">👑</span> : null}
        </div>
      ))}
    </div>
  );
}