"use client";

import * as React from "react";
import Link from "next/link";
import { Share } from "lucide-react";

import { useChallengesUi } from "@/components/challenges/challenges-context";
import { ChallengesProgressBar } from "@/components/challenges/challenges-progress-bar";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { BADGE_MONTHS } from "@/lib/challenges-data";

export function ChallengesModals() {
  const {
    completeModalOpen,
    setCompleteModalOpen,
    badgeModalId,
    setBadgeModalId,
  } = useChallengesUi();

  const fire = BADGE_MONTHS.find((b) => b.id === "may");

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
              <dd className="font-bold">+65</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-neutral-secondary">All-3 bonus</dt>
              <dd className="font-bold">+50</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-neutral-border pt-2">
              <dt className="font-bold text-neutral-black">Your total</dt>
              <dd className="font-bold text-primary-600">1,320</dd>
            </div>
          </dl>
          <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-left text-xs text-neutral-dark">
            📈 That moved you up to 20th this month, past two people
          </p>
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
        title="The Bloom Badge"
        description="July 2025"
        size="md"
      >
        <p className="text-sm text-neutral-secondary">
          Finish 20 of July&apos;s challenges and this is yours. You have 13, and
          13 days left.
        </p>
        <div className="mt-4 rounded-xl bg-neutral-surface p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold">13 of 20 challenges</span>
            <span className="text-neutral-secondary">65%</span>
          </div>
          <ChallengesProgressBar
            value={65}
            variant="gold"
            className="mt-2 h-2"
          />
          <p className="mt-2 text-xs text-neutral-secondary">
            About 1 a day from here. You are averaging 2.
          </p>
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
        open={badgeModalId === "fire"}
        onOpenChange={(o) => !o && setBadgeModalId(null)}
        showClose
        className="max-w-md"
        title=""
      >
        <div className="text-center">
          <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-rose-50 text-4xl">
            ❤️
          </span>
          <h2 className="mt-4 text-xl font-bold">The Fire Badge</h2>
          <p className="text-sm text-neutral-secondary">May 2025</p>
          <p className="mt-3 text-sm text-neutral-secondary">
            You finished 22 of the 20 challenges May needed. Earned on 28 May.
          </p>
        </div>
        <dl className="mt-4 space-y-2 rounded-xl bg-emerald-50 p-4 text-sm">
          <div className="flex justify-between">
            <dt>Challenges finished</dt>
            <dd className="font-bold">{fire?.earnedDetail?.finished}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Points from May</dt>
            <dd className="font-bold">{fire?.earnedDetail?.pointsFromMonth}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Your place that month</dt>
            <dd className="font-bold">{fire?.earnedDetail?.place}</dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-col gap-2">
          <Button variant="brand" className="h-11 rounded-full font-bold gap-2">
            <Share className="size-4" />
            Share this badge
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
        <h2 className="mt-4 text-xl font-bold">August is locked</h2>
        <p className="text-sm text-neutral-secondary">Opens 1 August</p>
        <p className="mt-3 text-sm text-neutral-secondary">
          August&apos;s badge is named on the first of the month. Finish this
          month first.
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