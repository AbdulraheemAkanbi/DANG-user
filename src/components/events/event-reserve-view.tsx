"use client";

import * as React from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronLeft,
  CreditCard,
  Lock,
  Mail,
  MapPin,
  ShoppingBag,
  Tag,
  Ticket,
} from "lucide-react";

import { EventSeatProgress } from "@/components/events/event-seat-progress";
import { EventThumbnail } from "@/components/events/event-thumbnail";
import { Button } from "@/components/ui/button";
import { formatNgn } from "@/lib/auth/membership-plans";
import type { DangEvent } from "@/lib/events-data";
import type { EventPriceQuote } from "@/lib/events/normalize";
import {
  eventLocationLabel,
  eventLocationSubline,
} from "@/lib/events/location-label";
import { eventDetailPath } from "@/lib/events/normalize";
import {
  eventReserveFormActions,
  eventReserveFormColumn,
  eventReserveLayout,
  eventReserveSummaryColumn,
} from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

type Step = 1 | 2 | 3;

export function EventReserveView({
  event,
  step,
  price,
  fullName,
  email,
  dietary,
  coupon,
  ticketRef,
  onFullNameChange,
  onEmailChange,
  onDietaryChange,
  onCouponChange,
  onApplyCoupon,
  onStepOneContinue,
  onPay,
  onAddToCalendar,
  isBusy,
}: {
  event: DangEvent;
  step: Step;
  price: EventPriceQuote | null;
  fullName: string;
  email: string;
  dietary: string;
  coupon: string;
  ticketRef: string | null;
  onFullNameChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onDietaryChange: (v: string) => void;
  onCouponChange: (v: string) => void;
  onApplyCoupon: () => void;
  onStepOneContinue: () => void;
  onPay: () => void;
  onAddToCalendar: () => void;
  isBusy?: boolean;
}) {
  const activeStep: Step = step;
  const totalNgn =
    price?.totalNgn
    ?? (event.priceMinor
      ? event.priceMinor + 1500
      : 0);
  const totalPaid = totalNgn > 0 ? formatNgn(totalNgn) : event.priceLabel;
  const path = eventDetailPath(event);

  return (
    <div className="w-full px-4 pb-10 pt-2 sm:px-6">
      <header className="flex items-center gap-3">
        <Link
          href={path}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border hover:bg-neutral-surface"
          aria-label="Back"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-neutral-black">Reserve your spot</h1>
          <p className="text-sm text-neutral-secondary">{event.title}</p>
        </div>
      </header>

      <ReserveStepper step={activeStep} className="mt-6" />

      {activeStep === 3 ? (
        <div className="mx-auto mt-8 w-full max-w-xl">
          <section className="rounded-[20px] border border-neutral-border bg-neutral-white p-6 sm:p-8">
            <ConfirmationPanel
              event={event}
              totalPaid={totalPaid}
              email={email}
              ticketRef={ticketRef}
              path={path}
              onAddToCalendar={onAddToCalendar}
            />
          </section>
        </div>
      ) : (
        <div className={cn("mt-8", eventReserveLayout)}>
          <ReserveSummaryCard
            event={event}
            variant={activeStep === 2 ? "payment" : "details"}
            price={price}
          />

          <section
            className={cn(
              eventReserveFormColumn,
              "rounded-[20px] border border-neutral-border bg-neutral-white p-5 sm:p-6",
            )}
          >
            {activeStep === 1 ? (
              <DetailsForm
                path={path}
                fullName={fullName}
                email={email}
                dietary={dietary}
                isFree={event.isFree}
                isBusy={isBusy}
                onFullNameChange={onFullNameChange}
                onEmailChange={onEmailChange}
                onDietaryChange={onDietaryChange}
                onContinue={onStepOneContinue}
              />
            ) : null}
            {activeStep === 2 ? (
              <PaymentForm
                path={path}
                totalPaid={totalPaid}
                coupon={coupon}
                isBusy={isBusy}
                onCouponChange={onCouponChange}
                onApplyCoupon={onApplyCoupon}
                onPay={onPay}
              />
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}

function ReserveSummaryCard({
  event,
  variant,
  price,
}: {
  event: DangEvent;
  variant: "details" | "payment";
  price: EventPriceQuote | null;
}) {
  const timeRange = `${event.time}${event.endTime ? ` – ${event.endTime}` : ""}`;

  return (
    <article
      className={cn(
        "h-fit w-full self-start rounded-[20px] border border-neutral-border bg-neutral-white p-4",
        eventReserveSummaryColumn,
      )}
    >
      <EventThumbnail
        eventId={event.id}
        imageUrl={event.imageUrl}
        className="h-[min(170px,42vw)] min-h-[140px] w-full rounded-2xl min-[751px]:h-[170px]"
        sizes="(max-width: 750px) 100vw, 38vw"
      />
      <h2 className="mt-4 font-bold leading-snug text-neutral-black">{event.title}</h2>
      <ul className="mt-3 space-y-2 text-sm text-neutral-secondary">
        <li className="flex gap-2">
          <Calendar className="size-4 shrink-0 text-primary-500" />
          {event.date} · {timeRange}
        </li>
        <li className="flex gap-2">
          <MapPin className="size-4 shrink-0 text-primary-500" />
          {eventLocationLabel(event)}
        </li>
      </ul>

      {variant === "payment" ? (
        <div className="mt-4 space-y-2 rounded-xl bg-neutral-surface px-4 py-3 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-neutral-secondary">Event ticket</span>
            <span className="font-medium text-neutral-black">{event.priceLabel}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-neutral-secondary">Processing fee</span>
            <span className="font-medium text-neutral-black">
              {formatNgn(price?.processingFeeNgn ?? 1500)}
            </span>
          </div>
          <div className="flex justify-between gap-4 border-t border-neutral-border pt-2 font-bold text-neutral-black">
            <span>Total</span>
            <span>
              {price
                ? formatNgn(price.totalNgn)
                : event.priceMinor
                  ? formatNgn(event.priceMinor + 1500)
                  : event.priceLabel}
            </span>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-4 text-lg font-bold text-neutral-black">{event.priceLabel}</p>
          <EventSeatProgress event={event} compact />
        </>
      )}
    </article>
  );
}

function DetailsForm({
  path,
  fullName,
  email,
  dietary,
  isFree,
  isBusy,
  onFullNameChange,
  onEmailChange,
  onDietaryChange,
  onContinue,
}: {
  path: string;
  fullName: string;
  email: string;
  dietary: string;
  isFree: boolean;
  isBusy?: boolean;
  onFullNameChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onDietaryChange: (v: string) => void;
  onContinue: () => void;
}) {
  return (
    <>
      <h2 className="font-bold text-neutral-black">Secure Your Attendance</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        We&apos;ll use these details for your ticket and event updates.
      </p>
      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          onContinue();
        }}
      >
        <div className="grid grid-cols-1 gap-4 min-[1001px]:grid-cols-2">
          <FormField
            label="Full Name"
            required
            value={fullName}
            onChange={onFullNameChange}
          />
          <FormField
            label="Email Address"
            required
            type="email"
            value={email}
            onChange={onEmailChange}
            icon={Mail}
          />
        </div>
        <label className="block text-sm font-semibold text-neutral-black">
          Accessibility or dietary needs
          <input
            value={dietary}
            onChange={(e) => onDietaryChange(e.target.value)}
            placeholder="Optional"
            className="mt-2 w-full rounded-xl border border-neutral-border bg-neutral-white px-4 py-3 text-sm font-normal text-neutral-black"
          />
        </label>
        <p className="flex gap-2 rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-primary-800">
          <span className="font-bold text-primary-600" aria-hidden>
            i
          </span>
          Your ticket and QR code will be sent to this email.
        </p>
        <div className={eventReserveFormActions}>
          <Button variant="outline" className="min-[1001px]:min-w-[120px]" asChild>
            <Link href={path}>Cancel</Link>
          </Button>
          <Button
            type="submit"
            variant="brand"
            className="min-[1001px]:min-w-[200px]"
            disabled={isBusy || !fullName.trim() || !email.trim()}
          >
            {isFree ? "Complete RSVP" : "Continue to Payment"}
          </Button>
        </div>
      </form>
    </>
  );
}

function PaymentForm({
  path,
  totalPaid,
  coupon,
  isBusy,
  onCouponChange,
  onApplyCoupon,
  onPay,
}: {
  path: string;
  totalPaid: string;
  coupon: string;
  isBusy?: boolean;
  onCouponChange: (v: string) => void;
  onApplyCoupon: () => void;
  onPay: () => void;
}) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-neutral-black">Make Payment</h2>
          <p className="mt-1 text-sm text-neutral-secondary">
            Pay securely with Paystack.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Lock className="size-3.5" />
          Secured
        </span>
      </div>

      <label className="mt-6 block text-sm font-semibold text-neutral-black">
        Coupon Code
        <div className="relative mt-2 flex">
          <Tag className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder" />
          <input
            value={coupon}
            onChange={(e) => onCouponChange(e.target.value)}
            placeholder="Enter code"
            className="min-w-0 flex-1 rounded-l-xl border border-neutral-border py-3 pl-10 pr-3 text-sm"
          />
          <button
            type="button"
            onClick={onApplyCoupon}
            className="shrink-0 rounded-r-xl border border-l-0 border-neutral-border bg-primary-50 px-4 text-sm font-semibold text-primary-600"
          >
            Apply
          </button>
        </div>
      </label>

      <p className="mt-6 flex gap-2 rounded-xl bg-neutral-surface px-3 py-3 text-sm text-neutral-secondary">
        <CreditCard className="size-5 shrink-0 text-primary-500" />
        Card entry happens in the Paystack window — nothing is stored on this page.
      </p>

      <div className={cn("mt-8", eventReserveFormActions)}>
        <Button variant="outline" className="min-[1001px]:min-w-[100px]" asChild>
          <Link href={`${path}/reserve`}>Back</Link>
        </Button>
        <Button
          type="button"
          variant="brand"
          className="min-[1001px]:min-w-[180px]"
          disabled={isBusy}
          onClick={onPay}
        >
          <ShoppingBag className="size-4" />
          Pay {totalPaid}
        </Button>
      </div>
    </>
  );
}

function ConfirmationPanel({
  event,
  totalPaid,
  email,
  ticketRef,
  path,
  onAddToCalendar,
}: {
  event: DangEvent;
  totalPaid: string;
  email: string;
  ticketRef: string | null;
  path: string;
  onAddToCalendar: () => void;
}) {
  return (
    <div className="text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
        ✓
      </span>
      <h2 className="mt-4 text-xl font-bold text-neutral-black">You&apos;re all set!</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        You&apos;re registered for {event.title}.
      </p>
      <div className="mt-6 space-y-4 rounded-2xl bg-neutral-surface p-4 text-left text-sm">
        <ConfirmRow
          icon={Calendar}
          title={event.date}
          sub={`${event.time}${event.endTime ? ` – ${event.endTime}` : ""}`}
        />
        <ConfirmRow
          icon={MapPin}
          title={eventLocationLabel(event)}
          sub={eventLocationSubline(event) ?? ''}
        />
        <ConfirmRow
          icon={Ticket}
          title={event.isFree ? "Free registration" : `${totalPaid} paid`}
          sub={`Ticket ID: ${ticketRef ?? event.userTicketId ?? "—"}`}
        />
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          variant="brand"
          className="flex-1 rounded-full"
          onClick={onAddToCalendar}
        >
          <Calendar className="size-4" />
          Add to Calendar
        </Button>
        <Button variant="outline" className="flex-1 rounded-full" asChild>
          <Link href={`${path}?tab=location`}>
            <Ticket className="size-4" />
            View Ticket
          </Link>
        </Button>
      </div>
      <p className="mt-4 text-xs text-neutral-secondary">
        {email
          ? `A confirmation email has been sent to ${email}`
          : "A confirmation email will be sent to you."}
      </p>
    </div>
  );
}

function ConfirmRow({
  icon: Icon,
  title,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  sub: string;
}) {
  return (
    <div className="flex gap-3">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-neutral-white text-primary-500 shadow-sm">
        <Icon className="size-4" />
      </span>
      <span>
        <span className="block font-semibold text-neutral-black">{title}</span>
        <span className="text-neutral-secondary">{sub}</span>
      </span>
    </div>
  );
}

function FormField({
  label,
  required,
  value,
  onChange,
  type = "text",
  icon: Icon,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <label className="block text-sm font-semibold text-neutral-black">
      {label}
      {required ? <span className="text-rose-500"> *</span> : null}
      <div className="relative mt-2">
        {Icon ? (
          <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder" />
        ) : null}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "w-full rounded-xl border border-neutral-border py-3 text-sm font-normal",
            Icon ? "pl-10 pr-4" : "px-4"
          )}
        />
      </div>
    </label>
  );
}

function ReserveStepper({ step, className }: { step: Step; className?: string }) {
  const labels = ["Details", "Payment", "Confirmation"] as const;
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-[20px] border border-neutral-border bg-neutral-white px-4 py-4 sm:px-8",
        className
      )}
    >
      {labels.map((label, i) => {
        const n = (i + 1) as Step;
        const done = step > n;
        const active = step === n;
        return (
          <React.Fragment key={label}>
            <span className="flex min-w-0 flex-col items-center gap-1.5 text-center text-xs font-medium">
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-full text-sm font-bold",
                  done || active
                    ? "bg-primary-500 text-white"
                    : "bg-neutral-surface text-neutral-secondary"
                )}
              >
                {done ? "✓" : n}
              </span>
              <span
                className={cn(
                  active ? "font-semibold text-primary-600" : "text-neutral-secondary"
                )}
              >
                {label}
              </span>
            </span>
            {i < 2 ? (
              <span
                className={cn(
                  "mx-1 h-px min-w-[24px] flex-1 sm:mx-3",
                  step > n ? "bg-primary-300" : "bg-neutral-border"
                )}
                aria-hidden
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
}