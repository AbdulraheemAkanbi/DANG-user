import * as React from "react";

import { Users } from "lucide-react";

import type { DangEvent } from "@/lib/events-data";
import { cn } from "@/lib/utils";

export const EventSeatProgress = React.memo(function EventSeatProgress({
  event,
  compact,
  variant = "default",
}: {
  event: DangEvent;
  compact?: boolean;
  variant?: "default" | "banner";
}) {
  if (!event.hasLimitedSeats || event.seatsTotal <= 0) {
    return null;
  }

  const remaining = event.seatsTotal - event.seatsTaken;
  const pct = Math.min(100, (event.seatsTaken / event.seatsTotal) * 100);
  const low = remaining <= 10;
  const statusText = low
    ? `${remaining} seats remaining`
    : (event.seatsLabel ?? `${remaining} seats remaining`);

  if (variant === "banner") {
    return (
      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#E9FAF5] px-4 py-3">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[#16B688]">
          <Users className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-sm font-semibold",
              low ? "text-rose-600" : "text-[#16B688]",
            )}
          >
            {statusText}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/90">
            <div
              className={cn(
                "h-full rounded-full",
                low ? "bg-rose-500" : "bg-[#16B688]",
              )}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <span className="shrink-0 text-sm font-medium text-neutral-secondary">
          {event.seatsTotal}
        </span>
      </div>
    );
  }

  return (
    <div className={compact ? "mt-3" : "mt-4"}>
      <div className="flex items-center justify-between text-xs">
        <span className={cn("font-semibold", low ? "text-rose-600" : "text-neutral-secondary")}>
          {statusText}
        </span>
        <span className="text-neutral-placeholder">
          {event.seatsTaken} / {event.seatsTotal}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-neutral-border">
        <div
          className={cn("h-full rounded-full", low ? "bg-rose-500" : "bg-primary-500")}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
});