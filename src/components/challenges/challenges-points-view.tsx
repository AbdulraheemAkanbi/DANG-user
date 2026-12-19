"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import {
  ChallengesAsideJulyBadge,
  ChallengesAsideTopMonth,
} from "@/components/challenges/challenges-aside-panels";
import {
  POINTS_EARN_ROWS,
  getUserStats,
  parseChallengesDemo,
} from "@/lib/challenges-data";

export function ChallengesPointsView() {
  const searchParams = useSearchParams();
  const demo = parseChallengesDemo(searchParams.get("demo"));
  const stats = getUserStats(demo);
  const backHref = searchParams.toString()
    ? `/challenges?${searchParams.toString()}`
    : "/challenges";
  const query = searchParams.toString();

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
            <h1 className="text-xl font-bold sm:text-2xl">How points work</h1>
            <p className="text-sm text-neutral-secondary">
              Opened from your points card
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neutral-border bg-neutral-white px-3 py-1.5 text-sm font-bold">
          {stats.streak} 🔥
        </span>
      </div>

      <Link
        href="/challenges/points"
        className="mt-6 block overflow-hidden rounded-2xl bg-gradient-to-br from-[#5B6FD4] via-[#6660E0] to-[#4A5CC4] p-6 text-white"
      >
        <p className="text-[10px] font-bold uppercase tracking-wider text-white/80">
          Your points
        </p>
        <p className="mt-2 text-4xl font-bold tabular-nums">
          {stats.allTimePoints.toLocaleString()}
        </p>
        <p className="mt-2 text-sm text-white/85">
          {stats.allTimePoints.toLocaleString()} all time • {stats.monthPoints}{" "}
          of them earned in July
        </p>
      </Link>

      <p className="mt-8 text-sm font-bold text-neutral-black">
        Three different things
      </p>
      <div className="mt-3 grid gap-3">
        {[
          { icon: "🔥", title: "Your streak", body: "Days in a row you have checked in." },
          { icon: "⭐", title: "Your points", body: "Everything you do adds up." },
          { icon: "🎯", title: "Your challenges", body: "Three small goals a day." },
        ].map((card) => (
          <div
            key={card.title}
            className="dang-surface bg-neutral-white p-4 flex items-center gap-3"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-neutral-surface text-lg">
              {card.icon}
            </span>
            <div className="flex flex-col">
            <p className="text-sm font-bold">{card.title}</p>
            <p className="mt-1 text-xs text-neutral-secondary">{card.body}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm font-bold text-neutral-black">
        What earns points
      </p>
      <ul className="mt-3 divide-y divide-neutral-border rounded-2xl border border-neutral-border bg-neutral-white">
        {POINTS_EARN_ROWS.map((row) => (
          <li
            key={row.title}
            className="flex items-center gap-3 px-4 py-3.5"
          >
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-lg ${row.bg}`}
            >
              {row.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-neutral-black">{row.title}</p>
              <p className="text-xs text-neutral-secondary">{row.cap}</p>
            </div>
            <span className="text-sm font-bold text-primary-600">
              +{row.points}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-10 space-y-4 xl:hidden">
        <ChallengesAsideTopMonth stats={stats} searchQuery={query} />
        <ChallengesAsideJulyBadge stats={stats} />
      </div>
    </div>
  );
}