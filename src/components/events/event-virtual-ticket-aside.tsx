"use client";

import * as React from "react";
import { Link2, Ticket } from "lucide-react";

import type { DangEvent } from "@/lib/events-data";

export const EventVirtualTicketAside = React.memo(function EventVirtualTicketAside({
  event,
}: {
  event: DangEvent;
}) {
  const ticketRef = event.userTicketId ?? "—";

  return (
    <aside className="rounded-[20px] border border-neutral-border bg-neutral-white p-5">
      <h2 className="font-bold text-neutral-black">Ticket details</h2>
      <p className="mt-1 text-xs text-neutral-secondary">
        Your registration for this online event.
      </p>

      <div className="mt-5 flex gap-3 border-t border-neutral-border pt-5">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
          <Ticket className="size-4" />
        </span>
        <span className="min-w-0 text-sm">
          <span className="block text-neutral-secondary">Ticket ID</span>
          <span className="break-all font-semibold text-neutral-black">
            {ticketRef}
          </span>
        </span>
      </div>

      <div className="mt-4 flex gap-3">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
          <Link2 className="size-4" />
        </span>
        <span className="min-w-0 text-sm">
          <span className="block text-neutral-secondary">Event link</span>
          {event.platformUrl ? (
            <a
              href={event.platformUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all font-semibold text-primary-600 hover:underline"
            >
              {event.platformUrl}
            </a>
          ) : (
            <span className="font-semibold text-neutral-black">----</span>
          )}
        </span>
      </div>
    </aside>
  );
});