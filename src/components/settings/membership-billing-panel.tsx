"use client";

import * as React from "react";
import { Download, Loader2 } from "lucide-react";

import { useAuthSession } from "@/app/signin/request";
import { usePaymentTiersQuery } from "@/app/payments/api-requests/tiers";
import {
  useCancelSubscriptionMutation,
  useDeletePaymentCardMutation,
  useDownloadReceiptsCsvMutation,
  useMySubscriptionQuery,
  usePauseSubscriptionMutation,
  usePaymentHistoryQuery,
  useResumeSubscriptionMutation,
  useSavedPaymentCardsQuery,
  useSetDefaultPaymentCardMutation,
} from "@/app/payments/api-requests/membership-billing";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useMembershipPlanCheckout } from "@/hooks/use-membership-plan-checkout";
import {
  formatNgn,
  type BillingInterval,
} from "@/lib/auth/membership-plans";
import {
  billingCycleLabel,
  formatBillingDate,
  paymentStatusLabel,
} from "@/lib/payments/membership-billing";
import type { SubscriptionPlanOption } from "@/lib/payments/tiers";
import { getApiErrorMessage, handleApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

type ConfirmAction = "cancel" | "pause" | "resume" | "remove-card" | null;

export function MembershipBillingPanel() {
  const { data: user } = useAuthSession();
  const subscriptionQuery = useMySubscriptionQuery();
  const cardsQuery = useSavedPaymentCardsQuery();
  const historyQuery = usePaymentHistoryQuery();
  const tiersQuery = usePaymentTiersQuery();

  const cancelSub = useCancelSubscriptionMutation();
  const pauseSub = usePauseSubscriptionMutation();
  const resumeSub = useResumeSubscriptionMutation();
  const setDefaultCard = useSetDefaultPaymentCardMutation();
  const deleteCard = useDeletePaymentCardMutation();
  const downloadCsv = useDownloadReceiptsCsvMutation();

  const [billing, setBilling] = React.useState<BillingInterval>("monthly");
  const [pauseMonths, setPauseMonths] = React.useState<1 | 2 | 3 | null>(1);
  const [confirm, setConfirm] = React.useState<{
    action: ConfirmAction;
    cardId?: string;
  }>({ action: null });
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [checkoutPlanId, setCheckoutPlanId] = React.useState<string | null>(null);

  const subscription = subscriptionQuery.data ?? null;
  const cards = cardsQuery.data ?? [];
  const payments = historyQuery.data ?? [];
  const plans = tiersQuery.data ?? [];

  const checkout = useMembershipPlanCheckout({
    payerEmail: user?.email,
    onPaid: () => {
      void subscriptionQuery.refetch();
      void historyQuery.refetch();
    },
  });

  const checkoutBusy = checkout.isLoading;

  async function handleChoosePlan(plan: SubscriptionPlanOption) {
    setActionError(null);
    setCheckoutPlanId(plan.apiPlanId);
    try {
      await checkout.startCheckout(plan, billing);
    } finally {
      setCheckoutPlanId((current) =>
        current === plan.apiPlanId ? null : current,
      );
    }
  }

  async function runConfirmedAction() {
    const { action, cardId } = confirm;
    if (!action) return;
    setActionError(null);

    try {
      if (action === "cancel") {
        await cancelSub.mutateAsync();
      } else if (action === "pause") {
        await pauseSub.mutateAsync(
          pauseMonths != null ? { months: pauseMonths } : {},
        );
      } else if (action === "resume") {
        await resumeSub.mutateAsync();
      } else if (action === "remove-card" && cardId) {
        await deleteCard.mutateAsync(cardId);
      }
      setConfirm({ action: null });
    } catch (err) {
      handleApiError(err, {
        fallback: "Something went wrong. Try again.",
        setError: setActionError,
      });
    }
  }

  async function handleSetDefault(cardId: string) {
    setActionError(null);
    try {
      await setDefaultCard.mutateAsync(cardId);
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not update default card.",
        setError: setActionError,
      });
    }
  }

  async function handleDownloadCsv() {
    setActionError(null);
    try {
      const blob = await downloadCsv.mutateAsync();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "dang-receipts.csv";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not download receipts.",
        setError: setActionError,
      });
    }
  }

  const confirmBusy =
    cancelSub.isPending
    || pauseSub.isPending
    || resumeSub.isPending
    || deleteCard.isPending;

  const showResume = subscription?.status === "paused";
  const showPause =
    subscription
    && (subscription.status === "active" || subscription.status === "canceling");
  const showCancel =
    subscription
    && subscription.status !== "canceled"
    && subscription.status !== "none"
    && !subscription.cancelAtPeriodEnd;

  return (
    <>
      <h2 className="text-lg font-bold">Membership & billing</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        Manage your plan, payment methods, and membership receipts.
      </p>

      {actionError ? (
        <p className="mt-4 text-sm text-error">{actionError}</p>
      ) : null}

      <section className="mt-6 rounded-2xl border border-neutral-border bg-neutral-surface/40 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
              Your subscription
            </p>
            {subscriptionQuery.isPending ? (
              <div className="mt-3 h-8 w-48 animate-pulse rounded-lg bg-neutral-border/60" />
            ) : subscriptionQuery.isError ? (
              <p className="mt-3 text-sm text-error">
                {getApiErrorMessage(
                  subscriptionQuery.error,
                  "Could not load subscription.",
                )}{" "}
                <button
                  type="button"
                  onClick={() => void subscriptionQuery.refetch()}
                  className="font-semibold text-primary-500 underline"
                >
                  Retry
                </button>
              </p>
            ) : subscription ? (
              <>
                <p className="mt-2 text-base font-bold text-neutral-black">
                  {subscription.planName}
                </p>
                <p className="mt-1 text-sm text-neutral-secondary">
                  {billingCycleLabel(subscription.billingCycle)}
                  {subscription.renewsAt && subscription.status === "active"
                    ? ` · Renews ${formatBillingDate(subscription.renewsAt)}`
                    : null}
                  {subscription.pausedUntil
                    ? ` · Paused until ${formatBillingDate(subscription.pausedUntil)}`
                    : null}
                  {subscription.cancelAtPeriodEnd && subscription.endsAt
                    ? ` · Access until ${formatBillingDate(subscription.endsAt)}`
                    : null}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-neutral-secondary">
                You don&apos;t have an active membership yet. Pick a plan below to
                subscribe.
              </p>
            )}
          </div>
          {subscription ? (
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-[10px] font-bold",
                subscription.status === "active" && "bg-emerald-50 text-emerald-700",
                subscription.status === "paused" && "bg-amber-50 text-amber-700",
                subscription.status === "canceling" && "bg-amber-50 text-amber-700",
                subscription.status !== "active"
                  && subscription.status !== "paused"
                  && subscription.status !== "canceling"
                  && "bg-neutral-surface text-neutral-secondary",
              )}
            >
              {subscription.statusLabel}
            </span>
          ) : null}
        </div>

        {subscription ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {showResume ? (
              <Button
                type="button"
                size="sm"
                variant="brand"
                disabled={resumeSub.isPending}
                onClick={() => setConfirm({ action: "resume" })}
              >
                Resume
              </Button>
            ) : null}
            {showPause ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={pauseSub.isPending}
                onClick={() => setConfirm({ action: "pause" })}
              >
                Pause
              </Button>
            ) : null}
            {showCancel ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                disabled={cancelSub.isPending}
                onClick={() => setConfirm({ action: "cancel" })}
              >
                Cancel renewal
              </Button>
            ) : null}
          </div>
        ) : null}
      </section>

      <section className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-bold text-neutral-black">Change plan</h3>
            <p className="mt-0.5 text-xs text-neutral-secondary">
              Checkout opens Paystack to complete any upgrade or switch.
            </p>
          </div>
          <div className="inline-flex rounded-full border border-neutral-border bg-neutral-white p-1">
            <BillingToggle
              active={billing === "monthly"}
              onClick={() => setBilling("monthly")}
            >
              Monthly
            </BillingToggle>
            <BillingToggle
              active={billing === "yearly"}
              onClick={() => setBilling("yearly")}
            >
              Yearly
            </BillingToggle>
          </div>
        </div>

        {tiersQuery.isError ? (
          <p className="mt-4 text-sm text-error">
            {getApiErrorMessage(tiersQuery.error, "Could not load plans.")}
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {(tiersQuery.isPending ? [1, 2, 3] : plans).map((plan) => {
              if (typeof plan === "number") {
                return (
                  <li
                    key={plan}
                    className="h-20 animate-pulse rounded-xl border border-neutral-border bg-neutral-surface"
                  />
                );
              }
              const isCurrent =
                subscription?.tier != null && subscription.tier === plan.tier;
              const price =
                billing === "yearly" ? plan.yearlyPriceNgn : plan.monthlyPriceNgn;
              const paying = checkoutPlanId === plan.apiPlanId && checkoutBusy;

              return (
                <li
                  key={plan.apiPlanId}
                  className="flex flex-col gap-3 rounded-xl border border-neutral-border bg-neutral-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{plan.name}</p>
                    <p className="text-xs text-neutral-secondary">
                      {formatNgn(price)} / {billing === "yearly" ? "year" : "month"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={isCurrent ? "outline" : "brand"}
                    disabled={isCurrent || paying || checkoutBusy}
                    onClick={() => void handleChoosePlan(plan)}
                    className="shrink-0"
                  >
                    {paying ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Opening checkout…
                      </>
                    ) : isCurrent ? (
                      "Current plan"
                    ) : (
                      "Choose plan"
                    )}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        {checkout.paystackRunner}
      </section>

      <section className="mt-8">
        <h3 className="text-sm font-bold text-neutral-black">Saved cards</h3>
        <p className="mt-0.5 text-xs text-neutral-secondary">
          Cards saved from past Paystack checkouts.
        </p>

        {cardsQuery.isError ? (
          <p className="mt-4 text-sm text-error">
            {getApiErrorMessage(cardsQuery.error, "Could not load cards.")}
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {cardsQuery.isPending
              ? [1, 2].map((i) => (
                  <li
                    key={i}
                    className="h-16 animate-pulse rounded-xl border border-neutral-border bg-neutral-surface"
                  />
                ))
              : cards.length === 0
                ? (
                    <li className="rounded-xl border border-dashed border-neutral-border px-4 py-6 text-center text-sm text-neutral-secondary">
                      No saved cards yet.
                    </li>
                  )
                : cards.map((card) => (
                    <li
                      key={card.id}
                      className="flex flex-col gap-3 rounded-xl border border-neutral-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold">
                          {card.brand} ···· {card.last4}
                          {card.isDefault ? (
                            <span className="ml-2 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-700">
                              Default
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-neutral-secondary">
                          Expires{" "}
                          {card.expMonth != null && card.expYear != null
                            ? `${String(card.expMonth).padStart(2, "0")}/${String(card.expYear).slice(-2)}`
                            : "—"}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {!card.isDefault ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={setDefaultCard.isPending}
                            onClick={() => void handleSetDefault(card.id)}
                          >
                            Make default
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="text-rose-600 hover:bg-rose-50"
                          disabled={deleteCard.isPending}
                          onClick={() =>
                            setConfirm({ action: "remove-card", cardId: card.id })
                          }
                        >
                          Remove
                        </Button>
                      </div>
                    </li>
                  ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-bold text-neutral-black">Billing history</h3>
            <p className="mt-0.5 text-xs text-neutral-secondary">
              Membership payments on your account.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="gap-2"
            disabled={downloadCsv.isPending}
            onClick={() => void handleDownloadCsv()}
          >
            {downloadCsv.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            Download CSV
          </Button>
        </div>

        {historyQuery.isError ? (
          <p className="mt-4 text-sm text-error">
            {getApiErrorMessage(historyQuery.error, "Could not load payments.")}
          </p>
        ) : historyQuery.isPending ? (
          <div className="mt-4 h-32 animate-pulse rounded-xl border border-neutral-border bg-neutral-surface" />
        ) : payments.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-neutral-border px-4 py-8 text-center text-sm text-neutral-secondary">
            No membership payments yet.
          </p>
        ) : (
          <>
            <div className="mt-4 hidden overflow-x-auto rounded-xl border border-neutral-border md:block">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-neutral-surface text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-border">
                  {payments.map((row) => (
                    <tr key={row.id} className="bg-neutral-white">
                      <td className="whitespace-nowrap px-4 py-3 text-neutral-secondary">
                        {formatBillingDate(row.paidAt)}
                      </td>
                      <td className="px-4 py-3 font-medium">{row.title}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {formatNgn(row.amountNgn)}
                      </td>
                      <td className="px-4 py-3">
                        <PaymentStatusPill status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="mt-4 space-y-3 md:hidden">
              {payments.map((row) => (
                <li
                  key={row.id}
                  className="rounded-xl border border-neutral-border bg-neutral-white px-4 py-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{row.title}</p>
                      <p className="mt-0.5 text-xs text-neutral-secondary">
                        {formatBillingDate(row.paidAt)}
                      </p>
                    </div>
                    <PaymentStatusPill status={row.status} />
                  </div>
                  <p className="mt-2 text-sm font-bold">{formatNgn(row.amountNgn)}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <ConfirmModal
        open={confirm.action != null}
        action={confirm.action}
        pauseMonths={pauseMonths}
        onPauseMonthsChange={setPauseMonths}
        pending={confirmBusy}
        onOpenChange={(open) => {
          if (!open) setConfirm({ action: null });
        }}
        onConfirm={() => void runConfirmedAction()}
      />
    </>
  );
}

function PaymentStatusPill({
  status,
}: {
  status: Parameters<typeof paymentStatusLabel>[0];
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold",
        status === "SUCCESS" && "bg-emerald-50 text-emerald-700",
        status === "PENDING" && "bg-amber-50 text-amber-700",
        status === "FAILED" && "bg-rose-50 text-rose-700",
        status === "REFUNDED" && "bg-neutral-surface text-neutral-secondary",
        status === "UNKNOWN" && "bg-neutral-surface text-neutral-secondary",
      )}
    >
      {paymentStatusLabel(status)}
    </span>
  );
}

function BillingToggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
        active
          ? "bg-primary-500 text-white shadow-sm"
          : "text-neutral-secondary hover:text-neutral-black",
      )}
    >
      {children}
    </button>
  );
}

function ConfirmModal({
  open,
  action,
  pauseMonths,
  onPauseMonthsChange,
  pending,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  action: ConfirmAction;
  pauseMonths: 1 | 2 | 3 | null;
  onPauseMonthsChange: (value: 1 | 2 | 3 | null) => void;
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  let title = "";
  let description = "";

  if (action === "cancel") {
    title = "Cancel renewal?";
    description =
      "You will keep access until the end of your current billing period. After that, your membership benefits will end.";
  } else if (action === "pause") {
    title = "Pause membership?";
    description =
      "Billing pauses while you take a break. Choose how long, or pause until you resume manually.";
  } else if (action === "resume") {
    title = "Resume membership?";
    description = "Billing and membership benefits will continue on your usual schedule.";
  } else if (action === "remove-card") {
    title = "Remove this card?";
    description =
      "It will be removed from your saved payment methods. You can add a new card on your next checkout.";
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title} size="sm">
      <p className="text-sm leading-relaxed text-neutral-secondary">{description}</p>

      {action === "pause" ? (
        <PauseDurationOptions
          value={pauseMonths}
          onChange={onPauseMonthsChange}
        />
      ) : null}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
        <Button
          type="button"
          className={cn(
            "flex-1",
            (action === "cancel" || action === "remove-card")
              && "bg-rose-500 hover:bg-rose-600",
          )}
          variant={
            action === "cancel" || action === "remove-card" ? "default" : "brand"
          }
          disabled={pending}
          onClick={onConfirm}
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : "Confirm"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          disabled={pending}
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
      </div>
    </Modal>
  );
}

function PauseDurationOptions({
  value,
  onChange,
}: {
  value: 1 | 2 | 3 | null;
  onChange: (value: 1 | 2 | 3 | null) => void;
}) {
  const options: { label: string; months: 1 | 2 | 3 | null }[] = [
    { label: "1 month", months: 1 },
    { label: "2 months", months: 2 },
    { label: "3 months", months: 3 },
    { label: "Until I resume", months: null },
  ];

  return (
    <ul className="mt-4 space-y-2">
      {options.map((opt) => (
        <li key={opt.label}>
          <button
            type="button"
            onClick={() => onChange(opt.months)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm",
              value === opt.months
                ? "border-primary-300 bg-primary-50"
                : "border-neutral-border",
            )}
          >
            <span
              className={cn(
                "size-4 rounded-full border-2",
                value === opt.months
                  ? "border-primary-500 bg-primary-500"
                  : "border-neutral-border",
              )}
            />
            {opt.label}
          </button>
        </li>
      ))}
    </ul>
  );
}