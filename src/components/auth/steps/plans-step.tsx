"use client";

import * as React from "react";
import { Check } from "lucide-react";

import { usePaymentTiersQuery } from "@/app/payments/api-requests/tiers";
import { Button } from "@/components/ui/button";
import {
  formatNgn,
  type BillingInterval,
  type MembershipPlanId,
} from "@/lib/auth/membership-plans";
import { useMembershipPlanCheckout } from "@/hooks/use-membership-plan-checkout";
import type { SubscriptionPlanOption } from "@/lib/payments/tiers";
import { cn } from "@/lib/utils";

type PlansStepProps = {
  onSkip: () => void;
  onContinue: (planId: MembershipPlanId) => void;
  payerEmail?: string;
  isSubmitting?: boolean;
};

export function PlansStep({
  onSkip,
  onContinue,
  payerEmail,
  isSubmitting,
}: PlansStepProps) {
  const [billing, setBilling] = React.useState<BillingInterval>("monthly");
  const [payingPlanId, setPayingPlanId] = React.useState<string | null>(null);

  const tiersQuery = usePaymentTiersQuery();
  const plans = tiersQuery.data ?? [];

  const checkout = useMembershipPlanCheckout({
    payerEmail,
    onPaid: onContinue,
  });

  const checkoutBusy = checkout.isLoading;
  const stepBusy = Boolean(isSubmitting) || checkoutBusy;

  async function handleChoosePlan(plan: SubscriptionPlanOption) {
    setPayingPlanId(plan.apiPlanId);
    try {
      await checkout.startCheckout(plan, billing);
    } finally {
      setPayingPlanId((current) =>
        current === plan.apiPlanId ? null : current,
      );
    }
  }

  const gridCols =
    plans.length <= 1
      ? "lg:grid-cols-1"
      : plans.length === 2
        ? "lg:grid-cols-2"
        : "lg:grid-cols-3";

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-primary-50/40 via-neutral-background to-neutral-background px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col">
        <header className="relative text-center">
          <button
            type="button"
            onClick={onSkip}
            disabled={stepBusy}
            className="absolute right-0 top-0 text-sm font-bold text-primary-500 hover:text-primary-600 disabled:opacity-50"
          >
            Skip
          </button>
          <p className="text-h2 font-black tracking-tight text-primary-500">
            Dang!
          </p>
          <h1 className="mt-6 text-2xl font-bold text-neutral-black sm:text-3xl">
            Choose your plan
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-secondary">
            All plans include daily prayers, community access and streaks.
            Upgrade any time.
          </p>

          <div className="mx-auto mt-6 inline-flex rounded-full border border-neutral-border bg-neutral-white p-1">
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
              Yearly · save 20%
            </BillingToggle>
          </div>
        </header>

        {tiersQuery.isPending ? (
          <ul className={`mt-10 grid gap-5 ${gridCols}`}>
            {[0, 1, 2].map((i) => (
              <li
                key={i}
                className="h-[420px] animate-pulse rounded-2xl bg-neutral-surface"
              />
            ))}
          </ul>
        ) : tiersQuery.isError || plans.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-6 text-center text-sm text-rose-900">
            <p className="font-semibold">Could not load plans</p>
            <p className="mt-1 text-rose-800">
              Check your connection and try again.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4 rounded-full"
              onClick={() => void tiersQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : (
          <ul className={`mt-10 grid gap-5 ${gridCols}`}>
            {plans.map((plan) => (
              <li key={plan.apiPlanId}>
                <PlanCard
                  plan={plan}
                  billing={billing}
                  onChoose={() => void handleChoosePlan(plan)}
                  disabled={stepBusy}
                  choosing={payingPlanId === plan.apiPlanId && checkoutBusy}
                />
              </li>
            ))}
          </ul>
        )}

        <p className="mt-8 text-center text-xs text-neutral-placeholder">
          Cancel any time. Plans auto-renew until cancelled.
        </p>
      </div>
      {checkout.paystackRunner}
    </div>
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
        "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
        active
          ? "bg-primary-500 text-white"
          : "text-neutral-secondary hover:text-neutral-black",
      )}
    >
      {children}
    </button>
  );
}

function PlanCard({
  plan,
  billing,
  onChoose,
  disabled,
  choosing,
}: {
  plan: SubscriptionPlanOption;
  billing: BillingInterval;
  onChoose: () => void;
  disabled?: boolean;
  choosing?: boolean;
}) {
  const monthly = plan.monthlyPriceNgn;
  const yearly = plan.yearlyPriceNgn;
  const perMonthYearly = yearly > 0 ? Math.round(yearly / 12) : 0;

  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-2xl border bg-neutral-white p-6 shadow-sm",
        plan.recommended
          ? "border-primary-400 ring-1 ring-primary-200"
          : "border-neutral-border",
      )}
    >
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-bold text-neutral-black">{plan.name}</h2>
        {plan.recommended ? (
          <span className="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700">
            Recommended
          </span>
        ) : null}
      </div>
      {plan.description ? (
        <p className="mt-1 text-sm text-neutral-secondary">{plan.description}</p>
      ) : null}

      <div className="mt-4">
        {billing === "monthly" ? (
          <>
            <p className="text-3xl font-bold text-neutral-black">
              {formatNgn(monthly)}
              <span className="text-base font-medium text-neutral-secondary">
                {" "}
                /mo
              </span>
            </p>
            <p className="mt-1 text-xs text-neutral-placeholder">
              Billed monthly
            </p>
          </>
        ) : (
          <>
            <p className="text-3xl font-bold text-neutral-black">
              {formatNgn(yearly)}
              <span className="text-base font-medium text-neutral-secondary">
                {" "}
                /yr
              </span>
            </p>
            {perMonthYearly > 0 ? (
              <p className="mt-1 text-xs font-medium text-success">
                {formatNgn(perMonthYearly)}/mo · billed annually
              </p>
            ) : null}
          </>
        )}
      </div>

      <Button
        type="button"
        variant={plan.recommended ? "brand" : "outline"}
        className={cn(
          "mt-5 w-full rounded-full",
          !plan.recommended && "border-neutral-black text-neutral-black",
        )}
        disabled={disabled}
        onClick={onChoose}
      >
        {choosing
          ? "Opening Paystack…"
          : plan.recommended
            ? `Continue with ${plan.name}`
            : `Choose ${plan.name}`}
      </Button>

      {plan.benefits.length > 0 ? (
        <>
          <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-neutral-placeholder">
            Benefits
          </p>
          <ul className="mt-3 flex-1 space-y-2.5">
            {plan.benefits.map((benefit) => (
              <li
                key={benefit}
                className="flex gap-2 text-sm text-neutral-dark"
              >
                <Check
                  className="mt-0.5 size-4 shrink-0 text-primary-500"
                  strokeWidth={2.5}
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </article>
  );
}