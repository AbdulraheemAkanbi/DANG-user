"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, Calendar, Check, Loader2 } from "lucide-react";

import { useCancelTicketMutation } from "@/app/events/api-requests";
import { useEventsUi } from "@/components/events/events-context";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { EventThumbnail } from "@/components/events/event-thumbnail";
import { handleApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

const CANCEL_REASONS = [
  "Schedule conflict",
  "Can't attend in person",
  "Personal emergency",
  "Other",
] as const;

function CancelReasonOption({
  checked,
  label,
  onSelect,
}: {
  checked: boolean;
  label: string;
  onSelect: () => void;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition-colors",
        checked
          ? "border-primary-300 bg-primary-50"
          : "border-neutral-border bg-neutral-white hover:bg-neutral-background",
      )}
    >
      <input
        type="radio"
        name="cancel-reason"
        className="sr-only"
        checked={checked}
        onChange={onSelect}
      />
      <span
        aria-hidden
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          checked
            ? "border-primary-500 bg-primary-500"
            : "border-neutral-muted bg-transparent",
        )}
      >
        {checked ? (
          <span className="size-2 rounded-full bg-neutral-white" />
        ) : null}
      </span>
      <span className="font-medium text-neutral-black">{label}</span>
    </label>
  );
}

export function EventsModals() {
  const {
    cancelModalOpen,
    setCancelModalOpen,
    cancelledModalOpen,
    setCancelledModalOpen,
    cancelTarget,
    setCancelTarget,
  } = useEventsUi();
  const [reason, setReason] = React.useState<string>(CANCEL_REASONS[0]);
  const [error, setError] = React.useState<string | null>(null);
  const cancelTicket = useCancelTicketMutation();

  const event = cancelTarget?.event;

  React.useEffect(() => {
    if (cancelModalOpen) {
      setReason(CANCEL_REASONS[0]);
      setError(null);
    }
  }, [cancelModalOpen]);

  async function confirmCancel() {
    if (!cancelTarget?.ticketId) return;
    setError(null);
    try {
      await cancelTicket.mutateAsync({
        ticketId: cancelTarget.ticketId,
        reason,
      });
      setCancelModalOpen(false);
      setCancelledModalOpen(true);
      setCancelTarget(null);
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not cancel RSVP.",
        setError,
      });
    }
  }

  return (
    <>
      <Modal
        open={cancelModalOpen}
        onOpenChange={(open) => {
          setCancelModalOpen(open);
          if (!open) setCancelTarget(null);
        }}
        showClose={false}
        size="md"
        className="max-w-md"
      >
        <div>
          <div className="text-center">
            <span className="relative mx-auto flex size-16 items-center justify-center">
              <span
                className="absolute inset-0 rounded-full bg-error/15"
                aria-hidden
              />
              <span className="relative flex size-12 items-center justify-center rounded-full bg-error text-neutral-white shadow-[0_0_0_4px_rgba(250,250,247,0.9)]">
                <AlertCircle className="size-6" strokeWidth={2.25} />
              </span>
            </span>
            <h2 className="mt-5 text-xl font-bold text-neutral-black">
              Cancel your RSVP?
            </h2>
            <p className="mt-2 text-sm text-neutral-secondary">
              Your seat at {event?.title ?? "this event"} will be released to
              someone on the waitlist.
            </p>
          </div>
          {event ? (
            <div className="mt-5 flex gap-3 rounded-2xl border border-neutral-border bg-neutral-white p-3">
              <EventThumbnail
                eventId={event.id}
                imageUrl={event.imageUrl}
                className="h-16 w-16 shrink-0 rounded-xl"
                sizes="64px"
              />
              <div className="min-w-0 text-left">
                <p className="text-sm font-semibold text-neutral-black">
                  {event.title}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-primary-600">
                  <Calendar className="size-3.5 shrink-0 text-primary-500" />
                  {event.date} · {event.time}
                </p>
              </div>
            </div>
          ) : null}
          <p className="mt-5 text-sm font-semibold text-neutral-black">
            Reason for cancelling
          </p>
          <ul className="mt-3 space-y-2">
            {CANCEL_REASONS.map((r) => (
              <li key={r}>
                <CancelReasonOption
                  label={r}
                  checked={reason === r}
                  onSelect={() => setReason(r)}
                />
              </li>
            ))}
          </ul>
          {error ? (
            <p className="mt-3 text-center text-sm text-error">{error}</p>
          ) : null}
          <div className="mt-6 flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              disabled={cancelTicket.isPending}
              onClick={() => setCancelModalOpen(false)}
            >
              Keep my spot
            </Button>
            <Button
              className="flex-1 border-0 bg-secondary-500 text-neutral-white hover:bg-secondary-400 disabled:bg-neutral-muted disabled:text-neutral-white"
              disabled={cancelTicket.isPending || !cancelTarget?.ticketId}
              onClick={() => void confirmCancel()}
            >
              {cancelTicket.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Yes, cancel"
              )}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={cancelledModalOpen}
        onOpenChange={setCancelledModalOpen}
        showClose={false}
        size="md"
      >
        <div className="text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <Check className="size-6" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Your RSVP has been cancelled</h2>
          <p className="mt-2 text-sm text-neutral-secondary">
            Your seat has been released. You can register again if spots open up.
          </p>
          <div className="mt-6 flex gap-3">
            <Button variant="outline" className="flex-1" asChild>
              <Link href="/events">Browse events</Link>
            </Button>
            <Button
              variant="brand"
              className="flex-1"
              onClick={() => setCancelledModalOpen(false)}
            >
              Done
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}