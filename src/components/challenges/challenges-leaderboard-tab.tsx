"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Trophy } from "lucide-react";

import { useAuthSession } from "@/app/signin/request";
import { useRewardsLeaderboardQuery } from "@/app/rewards/api-requests";
import { LeaderboardRow } from "@/components/challenges/leaderboard-row";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import type {
  LeaderboardEntry,
  LeaderboardRange,
  UserChallengesStats,
} from "@/lib/challenges-data";
import { leaderboardRangeLabels } from "@/lib/challenges-data";
import { sessionMemberDisplay } from "@/lib/users/session-display";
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
  const rangeLabels = leaderboardRangeLabels(stats.monthLabel);

  const { data: session } = useAuthSession();

  const leaderboardQuery = useRewardsLeaderboardQuery(range, {
    monthLabel: stats.monthLabel ?? "this month",
  });

  const pages = leaderboardQuery.data?.pages ?? [];
  const board = pages[0];
  const items: LeaderboardEntry[] = pages.flatMap((p) => p.items);
  const you = React.useMemo(
    () =>
      enrichYouWithSessionAvatar(
        board?.you ?? null,
        sessionMemberDisplay(session),
      ),
    [board?.you, session],
  );
  const isFirst = Boolean(board?.youAreFirst ?? you?.rank === 1);
  const subtitle =
    board?.subtitle
    ?? (range === "month" && stats.julyDaysLeft > 0
      ? `${stats.julyDaysLeft} days left in ${stats.monthLabel ?? "this month"}`
      : stats.monthTotal > 0
        ? `${stats.monthTotal.toLocaleString()} members ranked`
        : null);

  function setRange(next: LeaderboardRange) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "leaderboard");
    if (next === "month") params.delete("range");
    else params.set("range", next);
    router.push(`/challenges?${params.toString()}`);
    setRangeOpen(false);
  }

  const podium = items.filter((e) => e.rank >= 1 && e.rank <= 3 && !e.isYou);
  const listWithoutPodium =
    range === "all"
      ? items.filter((e) => e.rank > 3 && !e.isYou)
      : items.filter((e) => !e.isYou);

  const showEmpty =
    !leaderboardQuery.isPending
    && items.length === 0
    && !you;

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <button
            type="button"
            onClick={() => setRangeOpen(!rangeOpen)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-border bg-neutral-white px-4 text-sm font-semibold"
          >
            {rangeLabels[range].title}
            <ChevronDown className="size-4 text-neutral-placeholder" />
          </button>
          {rangeOpen ? (
            <ul className="absolute left-0 top-full z-20 mt-2 w-52 rounded-2xl border border-neutral-border bg-neutral-white p-2 shadow-lg">
              {(Object.keys(rangeLabels) as LeaderboardRange[]).map((key) => (
                <li key={key}>
                  <button
                    type="button"
                    className={cn(
                      "w-full rounded-xl px-3 py-2.5 text-left",
                      range === key ? "bg-primary-50" : "hover:bg-neutral-surface",
                    )}
                    onClick={() => setRange(key)}
                  >
                    <span
                      className={cn(
                        "block text-sm font-bold",
                        range === key
                          ? "text-primary-600"
                          : "text-neutral-black",
                      )}
                    >
                      {rangeLabels[key].title}
                    </span>
                    <span
                      className={cn(
                        "block text-xs",
                        range === key
                          ? "text-primary-500"
                          : "text-neutral-secondary",
                      )}
                    >
                      {rangeLabels[key].hint}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {subtitle ? (
          <p className="text-xs text-neutral-secondary">{subtitle}</p>
        ) : null}
      </div>

      {leaderboardQuery.isPending ? (
        <p className="mt-8 text-sm text-neutral-secondary">Loading leaderboard…</p>
      ) : null}

      {showEmpty ? (
        <EmptyState
          className="mt-8"
          icon={Trophy}
          title="No leaderboard yet"
          description="When members start earning points for this period, rankings will show up here."
        />
      ) : null}

      {!showEmpty && !leaderboardQuery.isPending && isFirst && you && you.rank > 0 ? (
        <FirstPlaceBanner
          range={range}
          you={you}
          monthLabel={stats.monthLabel}
          daysLeftInPeriod={range === "month" ? stats.julyDaysLeft : undefined}
          runnerUp={
            items.find((e) => e.rank === 2)
            ?? items.find((e) => !e.isYou && e.rank > 1)
          }
          bannerHint={board?.firstPlaceBanner}
        />
      ) : null}

      {!showEmpty && !isFirst && you && you.rank > 0 && board?.pointsToPass ? (
        <p className="mt-4 rounded-xl bg-primary-50 px-4 py-3 text-sm font-medium text-primary-800">
          📈 {board.pointsToPass} more points to reach {you.rank - 1}
          {you.rank - 1 === 1 ? "st" : you.rank - 1 === 2 ? "nd" : you.rank - 1 === 3 ? "rd" : "th"}{" "}
          ({you.pointsLabel})
        </p>
      ) : null}

      {!showEmpty && !leaderboardQuery.isPending && range === "all" && podium.length >= 3 ? (
        <>
          <Podium entries={podium} className="mt-8" />
          {you && you.rank > 0 ? (
            <>
              <p className="mt-6 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
                Your row
              </p>
              <LeaderboardRow entry={you} variant="you" className="mt-2" />
            </>
          ) : null}
          {listWithoutPodium.length > 0 ? (
            <>
              <p className="mt-8 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
                Rankings
              </p>
              <LeaderboardList entries={listWithoutPodium} />
            </>
          ) : null}
        </>
      ) : null}

      {!showEmpty
      && !leaderboardQuery.isPending
      && !(range === "all" && podium.length >= 3) ? (
        <>
          {!isFirst && you && you.rank > 0 ? (
            <>
              <p className="mt-6 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
                Your row
              </p>
              <LeaderboardRow entry={you} variant="you" className="mt-2" />
            </>
          ) : null}
          {(isFirst ? items.length > 0 || you : listWithoutPodium.length > 0) ? (
            <>
              <p className="mt-8 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
                {isFirst ? "Everyone else" : "Rankings"}
              </p>
              <LeaderboardList
                entries={
                  isFirst && you
                    ? [
                        you,
                        ...items
                          .filter((e) => !e.isYou && e.id !== you.id)
                          .sort((a, b) => a.rank - b.rank),
                      ]
                    : listWithoutPodium
                }
              />
            </>
          ) : null}
        </>
      ) : null}

      {leaderboardQuery.hasNextPage ? (
        <Button
          variant="outline"
          className="mt-6 h-11 w-full rounded-full border-neutral-border font-bold"
          disabled={leaderboardQuery.isFetchingNextPage}
          onClick={() => leaderboardQuery.fetchNextPage()}
        >
          {leaderboardQuery.isFetchingNextPage ? "Loading…" : "Load more"}
        </Button>
      ) : null}
    </div>
  );
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

function enrichYouWithSessionAvatar(
  you: LeaderboardEntry | null,
  session: ReturnType<typeof sessionMemberDisplay>,
): LeaderboardEntry | null {
  if (!you) return null;
  return {
    ...you,
    initials: session.initials,
    avatarUrl: session.avatarUrl ?? you.avatarUrl,
  };
}

function FirstPlaceBanner({
  range,
  you,
  monthLabel,
  daysLeftInPeriod,
  runnerUp,
  bannerHint,
}: {
  range: LeaderboardRange;
  you: LeaderboardEntry;
  monthLabel?: string;
  daysLeftInPeriod?: number;
  runnerUp?: LeaderboardEntry;
  bannerHint?: string | null;
}) {
  const periodLabel =
    range === "week" ? "week" : range === "all" ? "period" : "month";
  const periodName =
    range === "month" ? monthLabel ?? "this month" : periodLabel;
  const ahead =
    runnerUp && runnerUp.points < you.points
      ? you.points - runnerUp.points
      : null;
  const pointsLine =
    range === "month"
      ? `${you.points.toLocaleString()} points in ${periodName}`
      : `${you.points.toLocaleString()} points this ${periodLabel}`;
  const subline =
    bannerHint
    ?? (ahead != null && ahead > 0 && runnerUp
      ? `${pointsLine} • ${ahead} ahead of ${firstName(runnerUp.name)}`
      : pointsLine);

  return (
    <div
      className={cn(
        "mt-6 flex h-[322px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl px-6 text-center text-white shadow-md",
        "bg-gradient-to-b from-[#E8A317] via-[#D4920A] to-[#C8860C]",
      )}
    >
      <Avatar
        initials={you.initials}
        color={you.color}
        size="xl"
        className="size-16 text-lg ring-4 ring-white/30"
        src={you.avatarUrl}
      />
      <h2 className="mt-5 text-2xl font-bold leading-tight">
        You are first this {periodLabel}
      </h2>
      <p className="mt-2 max-w-md text-sm font-medium text-white/95">
        {subline}
      </p>
      {daysLeftInPeriod != null && daysLeftInPeriod > 0 ? (
        <span className="mt-5 inline-flex items-center rounded-full bg-black/20 px-4 py-2 text-xs font-semibold tracking-wide">
          ⏳ {daysLeftInPeriod} days left to hold it
        </span>
      ) : null}
    </div>
  );
}

function LeaderboardList({ entries }: { entries: LeaderboardEntry[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {entries.map((e) => (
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
  );
}

function Podium({
  entries,
  className,
}: {
  entries: LeaderboardEntry[];
  className?: string;
}) {
  const top = [1, 2, 3]
    .map((rank) => entries.find((e) => e.rank === rank))
    .filter((e): e is LeaderboardEntry => Boolean(e));
  if (top.length < 3) return null;
  const order = [top[2], top[0], top[1]];
  const heights = ["h-24", "h-36", "h-28"];
  const labels = ["3", "1", "2"];

  return (
    <div className={cn("flex items-end justify-center gap-4 px-4", className)}>
      {order.map((person, i) => (
        <div key={person.id} className="flex w-full flex-col items-center">
          <Avatar
            initials={person.initials}
            color={person.color}
            size="md"
            className="mb-2"
          />
          <p className="text-xs font-bold">{person.name}</p>
          <p className="text-[10px] font-bold text-neutral-secondary">
            {person.pointsLabel}
          </p>
          <div
            className={cn(
              "mt-2 flex w-full items-end justify-center rounded-t-xl bg-primary-500 pb-2 text-lg font-bold text-white",
              heights[i],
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