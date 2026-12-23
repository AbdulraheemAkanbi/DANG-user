"use client";

import * as React from "react";
import Link from "next/link";

import { useChallengesUi } from "@/components/challenges/challenges-context";
import { ChallengesProgressBar } from "@/components/challenges/challenges-progress-bar";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import type { UserChallengesStats } from "@/lib/challenges-data";
import type { RewardsDaily } from "@/types/rewards";

type ChallengesModalsProps = {
  stats?: UserChallengesStats;
  daily?: RewardsDaily | null;
};

export function ChallengesModals({ stats, daily }: ChallengesModalsProps) {
  const {
    completeModalOpen,
    setCompleteModalOpen,
    badgeModalId,
    setBadgeModalId,
  } = useChallengesUi();

  const badgeTitle = stats?.badgeTitle ?? "Monthly badge";
  const monthLabel = stats?.monthLabel ?? "This month";
  const badgeCurrent = stats?.julyBadgeCurrent ?? 0;
  const badgeTotal = stats?.julyBadgeTotal ?? 20;
  const daysLeft = stats?.julyDaysLeft ?? 0;
  const badgePct =
    badgeTotal > 0 ? Math.min(100, Math.round((badgeCurrent / badgeTotal) * 100)) : 0;
  const allTime = stats?.allTimePoints?.toLocaleString() ?? "—";
  const bonus = daily?.bonusPoints ?? 50;
  const challengePoints = stats?.tasks?.length
    ? stats.tasks.reduce((sum, task) => sum + task.points, 0)
    : 0;

  return (
    <>
      <Modal
        open={completeModalOpen}
        onOpenChange={setCompleteModalOpen}
        showClose
        className="max-w-md p-0"
        title=""
      >
        <div className="px-2 pb-2 pt-0 text-center">
          <p className="text-lg" aria-hidden>
            ✨ 💜 🎉
          </p>
          <span className="mx-auto mt-2 flex size-16 items-center justify-center rounded-full bg-primary-50 text-3xl">
            🎯
          </span>
          <h2 className="mt-4 text-xl font-bold text-neutral-black">
            All 3 done today
          </h2>
          <p className="mt-2 text-sm text-neutral-secondary">
            That is the full set. Your prayer is read, your replies are in, and
            the room counted.
          </p>
          <dl className="mt-5 space-y-2 rounded-xl border border-neutral-border bg-neutral-surface p-4 text-left text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-neutral-secondary">Challenge points</dt>
              <dd className="font-bold">+{challengePoints}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-neutral-secondary">All-3 bonus</dt>
              <dd className="font-bold">+{bonus}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-neutral-border pt-2">
              <dt className="font-bold text-neutral-black">Your total</dt>
              <dd className="font-bold text-primary-600">{allTime}</dd>
            </div>
          </dl>
          {stats?.monthRank ? (
            <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-left text-xs text-neutral-dark">
              📈 You are {stats.pointsCardLine} this month
            </p>
          ) : null}
          <div className="mt-5 flex flex-col gap-2">
            <Button
              variant="brand"
              className="h-11 w-full rounded-full font-bold"
              onClick={() => setCompleteModalOpen(false)}
            >
              Nice
            </Button>
            <Button
              variant="outline"
              className="h-11 w-full rounded-full font-bold"
              asChild
            >
              <Link href="/challenges?tab=leaderboard">See the leaderboard</Link>
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={badgeModalId === "bloom"}
        onOpenChange={(o) => !o && setBadgeModalId(null)}
        title={badgeTitle}
        description={monthLabel}
        size="md"
      >
        <p className="text-sm text-neutral-secondary">
          Finish {badgeTotal} of {monthLabel}&apos;s challenges and this is yours.
          You have {badgeCurrent}
          {daysLeft > 0 ? `, and ${daysLeft} days left.` : "."}
        </p>
        <div className="mt-4 rounded-xl bg-neutral-surface p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold">
              {badgeCurrent} of {badgeTotal} challenges
            </span>
            <span className="text-neutral-secondary">{badgePct}%</span>
          </div>
          <ChallengesProgressBar
            value={badgePct}
            variant="gold"
            className="mt-2 h-2"
          />
        </div>
        <div className="mt-5 flex flex-col gap-2">
          <Button variant="brand" className="h-11 rounded-full font-bold" asChild>
            <Link href="/challenges">Go to today&apos;s three</Link>
          </Button>
          <Button
            variant="outline"
            className="h-11 rounded-full font-bold"
            onClick={() => setBadgeModalId(null)}
          >
            Close
          </Button>
        </div>
      </Modal>

      <Modal
        open={badgeModalId === "august-locked"}
        onOpenChange={(o) => !o && setBadgeModalId(null)}
        showClose
        className="max-w-sm text-center"
        title=""
      >
        <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-neutral-surface text-4xl">
          🔒
        </span>
        <h2 className="mt-4 text-xl font-bold">This month is locked</h2>
        <p className="text-sm text-neutral-secondary">{monthLabel}</p>
        <p className="mt-3 text-sm text-neutral-secondary">
          Finish the current month&apos;s badge progress before this one opens.
        </p>
        <Button
          variant="outline"
          className="mt-5 h-11 w-full rounded-full font-bold"
          onClick={() => setBadgeModalId(null)}
        >
          Close
        </Button>
      </Modal>
    </>
  );
}