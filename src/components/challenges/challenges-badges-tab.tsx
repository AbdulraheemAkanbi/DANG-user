"use client";

import * as React from "react";
import Link from "next/link";
import { Medal } from "lucide-react";

import { useRewardsBadgesQuery } from "@/app/rewards/api-requests";
import { BadgeMonthCard } from "@/components/challenges/badge-month-card";
import { useChallengesUi } from "@/components/challenges/challenges-context";
import { EmptyState } from "@/components/ui/empty-state";

export function ChallengesBadgesTab() {
  const { setBadgeModalId } = useChallengesUi();
  const badgesQuery = useRewardsBadgesQuery();
  const badges = badgesQuery.data ?? [];

  function onBadgeClick(state: string) {
    if (state === "active") setBadgeModalId("bloom");
    else if (state === "earned") setBadgeModalId("bloom");
    else if (state === "locked") setBadgeModalId("august-locked");
  }

  const showEmpty = !badgesQuery.isPending && badges.length === 0;

  return (
    <div className="mt-6">
      <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
        Monthly badges
      </p>

      {badgesQuery.isPending ? (
        <p className="mt-6 text-sm text-neutral-secondary">Loading badges…</p>
      ) : null}

      {showEmpty ? (
        <EmptyState
          className="mt-4"
          icon={Medal}
          title="No badges yet"
          description="Monthly badges will appear here once the rewards program publishes them."
        />
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {badges.map((badge) => (
            <BadgeMonthCard
              key={badge.id}
              badge={badge}
              onClick={() => onBadgeClick(badge.state)}
            />
          ))}
        </div>
      )}

      <div className="mt-8 rounded-2xl border border-primary-100 bg-primary-50/50 p-5">
        <span className="text-2xl">🌱</span>
        <h2 className="mt-2 text-lg font-bold text-neutral-black">
          How badges work
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-secondary">
          Each month has one badge. Finish enough of that month&apos;s challenges
          and it is yours. Miss it and the month closes without it.
        </p>
        <Link
          href="/challenges/how-it-works"
          className="mt-3 inline-block text-xs font-bold uppercase tracking-wide text-primary-600"
        >
          How it works →
        </Link>
      </div>
    </div>
  );
}