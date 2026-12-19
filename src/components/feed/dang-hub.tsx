"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { HubFromHub } from "@/components/feed/hub-from-hub";
import { HubPeopleNearYou } from "@/components/feed/hub-people-near-you";
import { HubYourSpaces } from "@/components/feed/hub-your-spaces";
import { HUB_MOODS, apiMoodToHub, type HubMoodId } from "@/lib/journey/mood";
import { cn } from "@/lib/utils";
import { HUB_COLUMN_PADDING, HUB_STACK } from "@/components/feed/hub-layout";
import type { JourneyToday } from "@/types/journey";

type DangHubProps = {
  today?: JourneyToday;
  isLoading?: boolean;
  onSelectMood: (moodId: HubMoodId) => void;
  onOpenIntention: () => void;
};

export const DangHub = React.memo(function DangHub({
  today,
  isLoading,
  onSelectMood,
  onOpenIntention,
}: DangHubProps) {
  const checkedIn = Boolean(today?.checkedInToday);
  const moodHub = apiMoodToHub(today?.mood ?? null);
  const points = today?.pointsAwardedToday ?? 5;

  return (
    <div className={cn(HUB_STACK, HUB_COLUMN_PADDING, "py-4 sm:py-5")}>
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-tertiary-600 via-tertiary-400 to-[#5bc4a0] p-5 text-white sm:p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-white/80">
          Trending space
        </p>
        <h2 className="mt-2 max-w-md text-xl font-bold leading-snug sm:text-2xl">
          10 sisters joined Money in the Room
        </h2>
        <p className="mt-2 max-w-sm text-sm text-white/85">
          Conversations on wealth, investing, and building soft systems together.
        </p>
        <Button
          size="sm"
          className="mt-4 rounded-full bg-neutral-white text-neutral-black hover:bg-neutral-surface"
        >
          Join Space
        </Button>
      </section>

      <section className="dang-surface bg-neutral-white p-4 sm:p-5">
        {isLoading ? (
          <div className="h-24 animate-pulse rounded-xl bg-neutral-surface" />
        ) : checkedIn && moodHub ? (
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary-50 text-2xl">
              {moodHub.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-neutral-black">
                Checked in today{" "}
                <span className="text-primary-600">+{points} points</span>
              </p>
              <p className="mt-0.5 text-sm text-neutral-secondary">
                {today?.intention
                  ? `Intention: ${today.intention}`
                  : moodHub.label === "great"
                    ? "Great is good. Keep going!"
                    : "Thanks for checking in. Keep going!"}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={onOpenIntention}>
              Intention
            </Button>
          </div>
        ) : (
          <>
            <h3 className="text-sm font-semibold text-neutral-black">
              How are you feeling today?
            </h3>
            <p className="mt-1 text-sm text-neutral-secondary">
              Daily check-in · tap a mood to continue
            </p>
            <div className="mt-4 flex flex-wrap justify-between gap-2 sm:gap-3">
              {HUB_MOODS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectMood(item.id)}
                  className="flex min-w-[56px] flex-1 flex-col items-center gap-1.5 rounded-xl px-1 py-2 transition-colors hover:bg-neutral-surface"
                >
                  <span className="text-2xl sm:text-3xl">{item.emoji}</span>
                  <span className="text-[11px] font-medium capitalize text-neutral-secondary">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      <HubPeopleNearYou />
      <HubFromHub />
      <HubYourSpaces />
    </div>
  );
});