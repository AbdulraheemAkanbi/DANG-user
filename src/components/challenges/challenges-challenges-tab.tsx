"use client";

import Link from "next/link";
import { Clock, Gift, Target } from "lucide-react";

import { useRewardsChallengesQuery } from "@/app/rewards/api-requests";
import { ChallengeTaskCard } from "@/components/challenges/challenge-task-card";
import { useChallengesUi } from "@/components/challenges/challenges-context";
import { useResetCountdown } from "@/components/challenges/use-reset-countdown";
import { EmptyState } from "@/components/ui/empty-state";
import { streakEndedCopy } from "@/lib/challenges/streak-ended-copy";
import type { UserChallengesStats } from "@/lib/challenges-data";
import { cn } from "@/lib/utils";

type ChallengesChallengesTabProps = {
  stats: UserChallengesStats;
  dailyEnabled?: boolean;
  /** From `GET /rewards/daily` → `allDone` */
  dailyAllDone: boolean;
  bonusPoints: number;
};

export function ChallengesChallengesTab({
  stats,
  dailyEnabled = true,
  dailyAllDone,
  bonusPoints,
}: ChallengesChallengesTabProps) {
  const { openCompleteModal } = useChallengesUi();
  const resetLabel = useResetCountdown();
  const campaigns = useRewardsChallengesQuery();
  const featured = campaigns.data?.[0];
  const monthLabel = stats.monthLabel ?? "This month";
  const tasksEmpty = dailyEnabled && stats.tasks.length === 0;
  const dailyOff = !dailyEnabled;
  const streakLost = stats.showStreakLost
    ? streakEndedCopy(stats.streakEndedMessage)
    : null;

  return (
    <div className="mt-6">
      {streakLost ? (
        <div className="mb-4 flex gap-3 rounded-2xl border border-rose-200/90 bg-[#FEF4F4] px-4 py-4 sm:gap-4 sm:px-5 sm:py-5">
          <span className="shrink-0 text-2xl leading-none" aria-hidden>
            💔
          </span>
          <div className="min-w-0 text-sm">
            <p className="font-bold text-rose-950">{streakLost.title}</p>
            <p className="mt-1.5 leading-relaxed text-rose-800/95">
              {streakLost.detail}
            </p>
          </div>
        </div>
      ) : null}

      {stats.showWelcome ? (
        <div className="mb-4 rounded-2xl border-2 border-primary-200 bg-neutral-white p-4 sm:p-5">
          <span className="text-2xl">🌱</span>
          <h2 className="mt-2 text-lg font-bold text-neutral-black">
            Welcome to challenges
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-secondary">
            Three small things a day. Do them and you will earn points, climb the
            board, and collect a badge each month.
          </p>
          <Link
            href="/challenges/how-it-works"
            className="mt-3 inline-block text-xs font-bold uppercase tracking-wide text-primary-600 hover:text-primary-700"
          >
            How it works →
          </Link>
        </div>
      ) : null}

      {featured ? (
        <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 px-4 py-3 text-center text-sm font-bold uppercase tracking-wider text-white shadow-sm">
          {featured.coverEmoji} {featured.title}
        </div>
      ) : !campaigns.isPending ? (
        <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 px-4 py-3 text-center text-sm font-bold uppercase tracking-wider text-white shadow-sm">
          {monthLabel} challenges
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
          Today&apos;s three
        </p>
        <p className="flex items-center gap-1.5 text-xs text-neutral-secondary">
          <Clock className="size-3.5" />
          {dailyAllDone ? "New set in:" : "Resets in"} {resetLabel}
        </p>
      </div>

      {dailyOff ? (
        <EmptyState
          className="mt-4"
          icon={Target}
          title="Daily challenges are off"
          description="Today's three aren't running right now. Check back when they're enabled again."
          compact
        />
      ) : tasksEmpty ? (
        <EmptyState
          className="mt-4"
          icon={Target}
          title="No daily challenges yet"
          description="Today's three aren't published yet. Check back later — they reset each morning."
          compact
        />
      ) : (
        <ul className="mt-3 space-y-3">
          {stats.tasks.map((task) => (
            <li key={task.id}>
              <ChallengeTaskCard task={task} />
            </li>
          ))}
        </ul>
      )}

      {dailyAllDone ? (
        <button
          type="button"
          onClick={openCompleteModal}
          className="mt-4 w-full rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-left text-sm font-medium text-emerald-800 transition-opacity hover:opacity-90"
        >
          ✅ All three done. +{bonusPoints} bonus added to your points.
        </button>
      ) : !tasksEmpty && !dailyOff ? (
        <div
          className={cn(
            "mt-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm",
            "bg-primary-50 text-primary-800",
          )}
        >
          <Gift className="size-4 shrink-0" />
          Finish all 3 today for a +{bonusPoints} bonus
        </div>
      ) : null}
    </div>
  );
}