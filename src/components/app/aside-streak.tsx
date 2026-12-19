"use client";

import * as React from "react";

import { useJourneyTodayQuery } from "@/app/journey/api-requests";

export const AsideStreak = React.memo(function AsideStreak() {
  const journeyToday = useJourneyTodayQuery();
  const current = journeyToday.data?.streak.current ?? 0;
  const record = Math.max(journeyToday.data?.streak.best ?? 0, current, 1);
  const progress = Math.min(100, (current / record) * 100);
  const remaining = Math.max(0, record - current);

  return (
    <section
      className="dang-surface flex h-[186px] w-full flex-col justify-between overflow-hidden p-4 text-white"
      style={{
        background:
          "linear-gradient(132.16deg, #5F59DE 14.89%, #8B54C9 85.82%)",
        boxShadow: "0px 10px 28px 0px #6056CD52",
      }}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-white/90">
        Your streak
      </p>

      <div className="flex items-baseline gap-2">
        <span className="text-[40px] font-bold leading-none tracking-tight">
          {journeyToday.isPending ? "…" : current}
        </span>
        <span className="text-sm font-normal text-white/95">days in a row</span>
      </div>

      {journeyToday.data?.streak.endedMessage ? (
        <p className="text-xs text-white/90 line-clamp-2">
          {journeyToday.data.streak.endedMessage}
        </p>
      ) : (
        <div className="space-y-2">
          <div className="h-2 overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-[width]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-white/90">
            <span>
              {current >= record
                ? "You matched your record"
                : `${remaining} more to beat your record`}
            </span>
            <span className="shrink-0 font-semibold tabular-nums">
              {record}
            </span>
          </div>
        </div>
      )}
    </section>
  );
});