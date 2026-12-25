"use client";

import * as React from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";

import {
  useJoinWaitlistMutation,
  useLeaveWaitlistMutation,
} from "@/app/events/api-requests";
import { Button } from "@/components/ui/button";
import type { DangEvent } from "@/lib/events-data";
import { eventDetailPath, eventReservePath } from "@/lib/events/normalize";
import { handleApiError } from "@/lib/api-error";
import { eventDetailMobileRsvpBarInset } from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

export const EventDetailMobileRsvpBar = React.memo(
  function EventDetailMobileRsvpBar({
    event,
    onWaitlist = false,
  }: {
    event: DangEvent;
    onWaitlist?: boolean;
  }) {
    const joinWaitlist = useJoinWaitlistMutation(event.id);
    const leaveWaitlist = useLeaveWaitlistMutation(event.id);
    const registered = Boolean(event.userTicketId);

    if (registered) return null;

    const basePath = eventDetailPath(event);
    const locationHref = `${basePath}?tab=location`;

    async function handleWaitlist() {
      try {
        if (onWaitlist) await leaveWaitlist.mutateAsync();
        else await joinWaitlist.mutateAsync();
      } catch (err) {
        handleApiError(err, { fallback: "Could not update waitlist." });
      }
    }

    return (
      <div
        className={cn(
          "fixed bottom-2.5 z-30 hidden items-center gap-2 max-[520px]:bottom-[4.75rem] max-[700px]:flex",
          eventDetailMobileRsvpBarInset,
        )}
      >
        {event.isFull ? (
          <Button
            type="button"
            variant="brand"
            className="h-12 min-w-0 flex-1 rounded-full text-sm font-bold"
            disabled={joinWaitlist.isPending || leaveWaitlist.isPending}
            onClick={() => void handleWaitlist()}
          >
            {onWaitlist ? "Leave waitlist" : "Join waitlist"}
          </Button>
        ) : (
          <Button
            variant="brand"
            className="h-12 min-w-0 flex-1 rounded-full text-sm font-bold"
            asChild
          >
            <Link href={eventReservePath(event)}>RSVP Now</Link>
          </Button>
        )}
        <Link
          href={locationHref}
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white text-neutral-dark shadow-sm"
          aria-label="Event location"
        >
          <MapPin className="size-5" />
        </Link>
      </div>
    );
  },
);