"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";

import {
  ChallengesAsidePointsCard,
  ChallengesAsideJulyBadge,
} from "@/components/challenges/challenges-aside-panels";
import { Button } from "@/components/ui/button";
import { useRewardsEarningQuery } from "@/app/rewards/api-requests";
import { useChallengesStats } from "@/components/challenges/use-challenges-stats";

const STEPS = [
  {
    n: 1,
    title: "A new set lands every morning",
    body: "Three challenges, chosen for you. They reset at midnight whether you finish them or not.",
  },
  {
    n: 2,
    title: "Finish one and the points are yours",
    body: "Points never reset. They are what decides your place on the leaderboard.",
  },
  {
    n: 3,
    title: "Finish all three for a bonus",
    body: "An extra 50 points on top, once a day.",
  },
  {
    n: 4,
    title: "Finish enough in a month and the badge is yours",
    body: "Each month has its own badge. July is The Bloom Badge, and it needs 20 challenges.",
  },
] as const;

const ALSO_READ = [
  {
    href: "/challenges/points",
    icon: "⭐",
    title: "How points work",
    hint: "What earns points and the daily caps",
  },
  {
    href: "/challenges?tab=leaderboard",
    icon: "🏆",
    title: "How the leaderboard works",
    hint: "How places are decided and when it resets",
  },
  {
    href: "/challenges?tab=badges",
    icon: "🌻",
    title: "Monthly badges",
    hint: "What each month needs",
  },
] as const;

export function ChallengesHowItWorksView() {
  const searchParams = useSearchParams();
  const { stats } = useChallengesStats();
  const earning = useRewardsEarningQuery();
  const bonus = earning.data?.dailyBonusPoints ?? 50;
  const badgeRequired = earning.data?.monthlyBadgeRequired ?? 20;
  const monthLabel = stats.monthLabel ?? "Each month";
  const backHref = searchParams.toString()
    ? `/challenges?${searchParams.toString()}`
    : "/challenges";

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      <div className="flex items-start justify-between gap-4 pt-2 sm:pt-4">
        <div className="flex items-start gap-3">
          <Link
            href={backHref}
            className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border bg-neutral-white"
            aria-label="Back"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold sm:text-2xl">How challenges work</h1>
            <p className="text-sm text-neutral-secondary">
              Opened from the welcome card
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neutral-border bg-neutral-white px-3 py-1.5 text-sm font-bold">
          {stats.streak} 🔥
        </span>
      </div>

      <div className="dang-surface mt-6 bg-primary-50 p-5">
        <span className="text-2xl">🌱</span>
        <h2 className="mt-2 text-lg font-bold">Three small things a day</h2>
        <p className="mt-2 text-sm text-neutral-secondary">
          Do them and you will earn points, climb the board, and collect a badge
          each month. Nothing here takes more than a few minutes.
        </p>
      </div>

      <ol className="mt-6 space-y-3">
        {STEPS.map((step) => {
          let body: string = step.body;
          if (step.n === 3) {
            body = `An extra ${bonus} points on top, once a day.`;
          }
          if (step.n === 4) {
            body = `Each month has its own badge. ${monthLabel} needs ${badgeRequired} challenges.`;
          }
          return (
            <li
              key={step.n}
              className="dang-surface flex gap-4 bg-neutral-white p-4"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-500 text-sm font-bold text-white">
                {step.n}
              </span>
              <div>
                <p className="font-bold text-neutral-black">{step.title}</p>
                <p className="mt-1 text-sm text-neutral-secondary">{body}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex gap-2 rounded-2xl bg-primary-50 px-4 py-3 text-sm text-primary-800">
        <Info className="size-4 shrink-0" />
        A streak and a badge are different things. The streak counts days in a
        row you checked in. The badge counts challenges finished in the month.
      </div>

      <Button
        variant="brand"
        className="mt-6 h-12 w-full rounded-full font-bold"
        asChild
      >
        <Link href="/challenges">Start today&apos;s three</Link>
      </Button>

      <div className="mt-10 space-y-4 xl:hidden">
        <ChallengesAsidePointsCard stats={stats} />
        <AsideAlsoReading />
        <ChallengesAsideJulyBadge stats={stats} />
      </div>
    </div>
  );
}

export function AsideAlsoReading({ className }: { className?: string }) {
  return (
    <section
      className={`dang-surface w-full bg-neutral-white p-4 ${className ?? ""}`}
    >
      <h2 className="text-sm font-bold text-neutral-black">Also worth reading</h2>
      <ul className="mt-3 space-y-1">
        {ALSO_READ.map((item) => (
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
                <span className="block text-xs text-neutral-secondary">
                  {item.hint}
                </span>
              </span>
              <span className="text-neutral-placeholder">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}