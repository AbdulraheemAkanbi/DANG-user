import * as React from "react";

import type { DangEvent } from "@/lib/events-data";
import { cn } from "@/lib/utils";

export const EventSeatProgress = React.memo(function EventSeatProgress({
  event,
  compact,
}: {
  event: DangEvent;
  compact?: boolean;
}) {
  if (!event.hasLimitedSeats || event.seatsTotal <= 0) {
    return null;
  }

  const remaining = event.seatsTotal - event.seatsTaken;
  const pct = Math.min(100, (event.seatsTaken / event.seatsTotal) * 100);
  const low = remaining <= 10;
  const statusText = low
    ? `${remaining} seats remaining`
    : (event.seatsLabel ?? `${remaining} seats left`);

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