"use client";

import * as React from "react";
import Link from "next/link";

import { BadgeMonthCard } from "@/components/challenges/badge-month-card";
import { useChallengesUi } from "@/components/challenges/challenges-context";
import { BADGE_MONTHS } from "@/lib/challenges-data";

type ChallengesBadgesTabProps = {
  demoQuery: string;
};

export function ChallengesBadgesTab({ demoQuery }: ChallengesBadgesTabProps) {
  const { setBadgeModalId } = useChallengesUi();
  const howHref = demoQuery
    ? `/challenges/how-it-works?${demoQuery}`
    : "/challenges/how-it-works";

  function onBadgeClick(id: string, state: string) {
    if (id === "jul") setBadgeModalId("bloom");
    else if (id === "may") setBadgeModalId("fire");
    else if (id === "aug") setBadgeModalId("august-locked");
    else if (state === "locked") setBadgeModalId("august-locked");
  }

  return (
    <div className="mt-6">
      <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
        Monthly badges
      </p>
      <Main className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {BADGE_MONTHS.map((badge) => (
          <BadgeMonthCard
            key={badge.id}
            badge={badge}
            onClick={() => onBadgeClick(badge.id, badge.state)}
          />
        ))}
      </Main>

      <Main className="mt-8 rounded-2xl border border-primary-100 bg-primary-50/50 p-5">
        <span className="text-2xl">🌱</span>
        <h2 className="mt-2 text-lg font-bold text-neutral-black">
          How badges work
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-secondary">
          Each month has one badge. Finish enough of that month&apos;s challenges
          and it is yours. Miss it and the month closes without it.
        </p>
        <Link
          href={howHref}
          className="mt-3 inline-block text-xs font-bold uppercase tracking-wide text-primary-600"
        >
          How it works →
        </Link>
      </Main>
    </div>
  );
}

function Main({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={className}>{children}</div>;
}