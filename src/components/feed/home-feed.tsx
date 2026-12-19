"use client";

import * as React from "react";

import {
  useJourneyTodayQuery,
  useStreakCheckInMutation,
} from "@/app/journey/api-requests";
import { CreatePostModal } from "@/components/feed/create-post-modal";
import { DailyIntentionModal } from "@/components/feed/daily-intention-modal";
import { DangHub } from "@/components/feed/dang-hub";
import { FollowingFeed } from "@/components/feed/following-feed";
import { ForYouFeed } from "@/components/feed/for-you-feed";
import { useAuthSession } from "@/app/signin/request";
import { handleApiError } from "@/lib/api-error";
import { intentionOptionIdFromText, intentionTextFromOptionId } from "@/lib/journey/intention-text";
import { hubMoodIdToApi, type HubMoodId } from "@/lib/journey/mood";
import { sessionMemberDisplay } from "@/lib/users/session-display";
import type { StreakCheckInPayload } from "@/types/journey";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "hub", label: "Dang Hub" },
  { id: "for-you", label: "For you" },
  { id: "following", label: "Following" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function HomeFeed() {
  const [tab, setTab] = React.useState<TabId>("hub");
  const [intentionOpen, setIntentionOpen] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [pendingMood, setPendingMood] = React.useState<HubMoodId | null>(null);

  const journeyToday = useJourneyTodayQuery();
  const checkIn = useStreakCheckInMutation();

  const openCreate = React.useCallback(() => setCreateOpen(true), []);

  const openIntention = React.useCallback(() => {
    setIntentionOpen(true);
  }, []);

  const onIntentionOpenChange = React.useCallback(
    (open: boolean) => {
      if (!open && checkIn.isPending) return;
      setIntentionOpen(open);
      if (!open) setPendingMood(null);
    },
    [checkIn.isPending],
  );

  const onCreateOpenChange = React.useCallback((open: boolean) => {
    setCreateOpen(open);
  }, []);

  const submitCheckIn = React.useCallback(
    async (payload: StreakCheckInPayload) => {
      try {
        await checkIn.mutateAsync(payload);
        setPendingMood(null);
        setIntentionOpen(false);
      } catch (error) {
        handleApiError(error, {
          fallback: "Could not complete check-in. Try again.",
        });
        throw error;
      }
    },
    [checkIn],
  );

  const buildPayloadWithMood = React.useCallback(
    (moodId: HubMoodId | null, intentionText?: string): StreakCheckInPayload => {
      const payload: StreakCheckInPayload = {};

      if (moodId) {
        payload.mood = hubMoodIdToApi(moodId);
      } else if (journeyToday.data?.mood) {
        payload.mood = journeyToday.data.mood;
      }

      if (intentionText?.trim()) {
        payload.intention = intentionText.trim().slice(0, 140);
      }

      return payload;
    },
    [journeyToday.data?.mood],
  );

  const onSelectMood = React.useCallback(
    (moodId: HubMoodId) => {
      if (journeyToday.data?.checkedInToday) return;
      setPendingMood(moodId);
      setIntentionOpen(true);
    },
    [journeyToday.data?.checkedInToday],
  );

  const onIntentionSaved = React.useCallback(
    async (intentionId: string) => {
      const text = intentionTextFromOptionId(intentionId);
      const payload = buildPayloadWithMood(pendingMood, text);

      if (!payload.mood && !payload.intention) {
        handleApiError(new Error('Missing check-in fields'), {
          fallback: 'Pick a mood first, then set your intention.',
        });
        return;
      }

      await submitCheckIn(payload);
    },
    [buildPayloadWithMood, pendingMood, submitCheckIn],
  );

  const onIntentionSkip = React.useCallback(async () => {
    if (!pendingMood) {
      setIntentionOpen(false);
      return;
    }
    await submitCheckIn(buildPayloadWithMood(pendingMood));
  }, [buildPayloadWithMood, pendingMood, submitCheckIn]);

  const { data: user } = useAuthSession();
  const display = sessionMemberDisplay(user);
  const streak = journeyToday.data?.streak.current ?? 0;
  const streakEnded = journeyToday.data?.streak.endedMessage;
  const initialIntentionId = intentionOptionIdFromText(
    journeyToday.data?.intention,
  );

  const dateLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <div className="min-h-full bg-neutral-background">
      <header className="sticky top-0 z-20 bg-neutral-white/95 backdrop-blur">
        <div className="flex items-start justify-between gap-3 px-4 pb-1 pt-4 sm:px-5">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-neutral-black">Home</h1>
            <p className="mt-0.5 truncate text-sm text-neutral-secondary">
              Good morning, {display.firstName} · {dateLabel}
            </p>
            {streakEnded ? (
              <p className="mt-1 text-xs text-rose-600">{streakEnded}</p>
            ) : null}
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neutral-border bg-neutral-white px-2.5 py-1 text-xs font-semibold text-neutral-black">
            {journeyToday.isPending ? "…" : streak}{" "}
            <span aria-hidden>🔥</span>
          </span>
        </div>
        <div
          role="tablist"
          aria-label="Home feeds"
          className="flex w-full items-center justify-between overflow-x-auto px-[75px] pb-1"
        >
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  "relative shrink-0 px-1 py-3 text-sm font-bold transition-colors",
                  active
                    ? "text-neutral-black"
                    : "text-neutral-placeholder hover:text-neutral-dark",
                )}
              >
                {item.label}
                {active ? (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary-500" />
                ) : null}
              </button>
            );
          })}
        </div>
      </header>

      {tab === "hub" ? (
        <DangHub
          today={journeyToday.data}
          isLoading={journeyToday.isPending}
          onSelectMood={onSelectMood}
          onOpenIntention={openIntention}
        />
      ) : null}

      {tab === "for-you" ? (
        <ForYouFeed onOpenComposer={openCreate} />
      ) : null}

      {tab === "following" ? (
        <FollowingFeed onOpenComposer={openCreate} />
      ) : null}

      <DailyIntentionModal
        open={intentionOpen}
        onOpenChange={onIntentionOpenChange}
        onSaved={onIntentionSaved}
        onSkip={onIntentionSkip}
        isSubmitting={checkIn.isPending}
        requireSelection={Boolean(pendingMood)}
        initialSelected={initialIntentionId}
      />
      <CreatePostModal open={createOpen} onOpenChange={onCreateOpenChange} />
    </div>
  );
}