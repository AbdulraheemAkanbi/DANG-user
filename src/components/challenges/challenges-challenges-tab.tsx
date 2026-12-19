"use client";

import * as React from "react";
import Link from "next/link";
import { Clock, Gift } from "lucide-react";

import { ChallengeTaskCard } from "@/components/challenges/challenge-task-card";
import { useResetCountdown } from "@/components/challenges/use-reset-countdown";
import type { UserChallengesStats } from "@/lib/challenges-data";
import { cn } from "@/lib/utils";

type ChallengesChallengesTabProps = {
  stats: UserChallengesStats;
  demoQuery: string;
};

export function ChallengesChallengesTab({
  stats,
  demoQuery,
}: ChallengesChallengesTabProps) {
  const resetLabel = useResetCountdown();
  const howHref = demoQuery
    ? `/challenges/how-it-works?${demoQuery}`
    : "/challenges/how-it-works";

  return (
    <div className="mt-6">
      {stats.showStreakLost ? (
        <div className="mb-4 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-4 text-sm text-neutral-dark">
          <span className="font-bold">Your 12 day streak ended.</span> You did
          not check in on Sunday. Check in today and you start again at one.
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
            href={howHref}
            className="mt-3 inline-block text-xs font-bold uppercase tracking-wide text-primary-600 hover:text-primary-700"
          >
            How it works →
          </Link>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 px-4 py-3 text-center text-sm font-bold uppercase tracking-wider text-white shadow-sm">
        July challenge
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
          Today&apos;s three
        </p>
        <p className="flex items-center gap-1.5 text-xs text-neutral-secondary">
          <Clock className="size-3.5" />
          {stats.showAllDoneBanner ? "New set in:" : "Resets in"} {resetLabel}
        </p>
      </div>

      <ul className="mt-3 space-y-3">
        {stats.tasks.map((task) => (
          <li key={task.id}>
            <ChallengeTaskCard task={task} />
          </li>
        ))}
      </ul>

      {stats.showAllDoneBanner ? (
        <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          ✅ All three done. +50 bonus added to your points.
        </div>
      ) : (
        <div
          className={cn(
            "mt-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm",
            "bg-primary-50 text-primary-800"
          )}
        >
          <Gift className="size-4 shrink-0" />
          Finish all 3 today for a +50 bonus
        </div>
      )}
    </div>
  );
}