"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Ticket } from "lucide-react";

import {
  useDownloadEventIcsMutation,
  useEventDetailQuery,
  useEventPriceQuery,
} from "@/app/events/api-requests";
import { useAuthSession } from "@/app/signin/request";
import { EventReserveView } from "@/components/events/event-reserve-view";
import { EmptyState } from "@/components/ui/empty-state";
import { useEventRsvpCheckout } from "@/hooks/use-event-rsvp-checkout";
import { getApiErrorMessage } from "@/lib/api-error";
import type { EventPriceQuote } from "@/lib/events/normalize";
import { eventIsVirtual } from "@/lib/events/location-label";
import { eventDetailPath } from "@/lib/events/normalize";
import { sessionMemberDisplay } from "@/lib/users/session-display";

function parseReserveStep(stepParam: string | null): 1 | 2 | 3 {
  if (stepParam === "payment") return 2;
  if (stepParam === "confirmation") return 3;
  return 1;
}

export function EventReservePageClient({ eventId }: { eventId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const step = parseReserveStep(searchParams.get("step"));
  const detailQuery = useEventDetailQuery(eventId);
  const event = detailQuery.data?.event;

  const { data: user } = useAuthSession();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [dietary, setDietary] = React.useState("");
  const [coupon, setCoupon] = React.useState("");

  const priceQuery = useEventPriceQuery(eventId || null, coupon);
  const [ticketRef, setTicketRef] = React.useState<string | null>(null);
  const checkout = useEventRsvpCheckout(eventId, {
    payerEmail: email || user?.email,
  });
  const downloadIcs = useDownloadEventIcsMutation(eventId);

  React.useEffect(() => {
    const display = sessionMemberDisplay(user);
    if (display.name && !fullName) setFullName(display.name);
    if (user?.email && !email) setEmail(user.email);
  }, [user, fullName, email]);

  React.useEffect(() => {
    if (!event?.userTicketId) return;
    if (step === 3) return;
    const base = eventDetailPath(event);
    const dest = eventIsVirtual(event) ? base : `${base}?tab=location`;
    router.replace(dest);
  }, [event, step, router]);

  const price: EventPriceQuote | null = priceQuery.data ?? null;

  function goToStep(next: "payment" | "confirmation") {
    const base = event ? eventDetailPath(event) : `/events/${eventId}`;
    router.push(`${base}/reserve?step=${next}`);
  }

  async function submitRsvp(onDone: () => void) {
    if (!eventId) return;
    await checkout.submitRsvp(
      {
        fullName: fullName.trim(),
        email: email.trim(),
        dietaryOption: dietary.trim() || undefined,
        provider: "PAYSTACK",
      },
      (result) => {
        if (result.ticketId) setTicketRef(result.ticketId);
        else if (result.reference) setTicketRef(result.reference);
        onDone();
      },
    );
  }

  async function handleStepOneContinue() {
    if (!event) return;
    if (event.isFree) {
      await submitRsvp(() => goToStep("confirmation"));
      return;
    }
    goToStep("payment");
  }

  async function handlePay() {
    await submitRsvp(() => goToStep("confirmation"));
  }

  async function handleAddToCalendar() {
    if (!eventId) return;
    try {
      const blob = await downloadIcs.mutateAsync();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "event.ics";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      // toast handled in mutation consumer if needed
    }
  }

  if (detailQuery.isPending) {
    return <div className="mt-6 h-48 animate-pulse rounded-2xl bg-neutral-surface" />;
  }

  if (detailQuery.isError || !event) {
    return (
      <EmptyState
        className="mx-4 mt-6"
        icon={Ticket}
        title="Could not load this event"
        description={getApiErrorMessage(
          detailQuery.error,
          "Try again or pick another event from Discover.",
        )}
        iconClassName="text-error"
        iconWrapClassName="bg-secondary-50"
        actions={
          <Link
            href="/events"
            className="inline-flex rounded-full bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to events
          </Link>
        }
      />
    );
  }

  return (
    <>
      <EventReserveView
        event={event}
        step={step}
        price={price}
        fullName={fullName}
        email={email}
        dietary={dietary}
        coupon={coupon}
        ticketRef={ticketRef}
        onFullNameChange={setFullName}
        onEmailChange={setEmail}
        onDietaryChange={setDietary}
        onCouponChange={setCoupon}
        onApplyCoupon={() => void priceQuery.refetch()}
        onStepOneContinue={() => void handleStepOneContinue()}
        onPay={() => void handlePay()}
        onAddToCalendar={() => void handleAddToCalendar()}
        isBusy={checkout.isBusy}
      />
      {checkout.paystackRunner}
    </>
  );
}