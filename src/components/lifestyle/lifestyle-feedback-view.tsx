"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { handleApiError } from "@/lib/api-error";

import { useSubmitTesterFeedbackMutation } from "@/app/(app)/lifestyle/api-requests/perks";
import {
  LifestylePageHeader,
  LifestyleProductRow,
  StarsRow,
} from "@/components/lifestyle/lifestyle-shared";
import { Button } from "@/components/ui/button";
import type { LifestyleProduct } from "@/lib/lifestyle-data";
import type { SubmitTesterFeedbackBody } from "@/types/perks";
import { cn } from "@/lib/utils";

const MAX_CHARS = 150;

type PurchaseIntent = "yes" | "maybe" | "no";

function intentToWouldBuy(intent: PurchaseIntent): SubmitTesterFeedbackBody["wouldBuy"] {
  if (intent === "yes") return "YES";
  if (intent === "maybe") return "MAYBE";
  return "NO";
}

type LifestyleFeedbackViewProps = {
  product: LifestyleProduct;
  applicationId: string;
};

export function LifestyleFeedbackView({
  product,
  applicationId,
}: LifestyleFeedbackViewProps) {
  const router = useRouter();
  const submitFeedback = useSubmitTesterFeedbackMutation();
  const [rating, setRating] = React.useState(4);
  const [intent, setIntent] = React.useState<PurchaseIntent>("yes");
  const [text, setText] = React.useState("");
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const weeks = product.testedWeeks ?? 2;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    const comments = text.trim();
    if (comments.length < 2) {
      setSubmitError("Add a short note about your experience.");
      return;
    }
    try {
      await submitFeedback.mutateAsync({
        applicationId,
        body: {
          wouldBuy: intentToWouldBuy(intent),
          comments,
          productName: product.name,
          rating,
        },
      });
      router.push(`/lifestyle/feedback/${product.slug}/thanks`);
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not submit feedback. Try again.",
        setError: setSubmitError,
      });
    }
  }

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      <LifestylePageHeader
        backHref="/lifestyle"
        title="Your feedback"
        subtitle={`${product.name} • tested for ${weeks} weeks`}
      />

      <div className="dang-surface mt-6 bg-neutral-white p-4">
        <LifestyleProductRow
          name={product.name}
          meta={`Tested for ${weeks} weeks`}
          metaClassName="font-medium text-primary-600"
        />
      </div>

      {submitError ? (
        <p className="mt-4 text-sm text-error">{submitError}</p>
      ) : null}

      <form onSubmit={(e) => void onSubmit(e)} className="mt-6 space-y-6">
        <div>
          <p className="text-sm font-bold text-neutral-black">
            How would you rate it?
          </p>
          <div className="mt-2">
            <StarsRow rating={rating} interactive onChange={setRating} />
          </div>
        </div>

        <div>
          <p className="text-sm font-bold text-neutral-black">
            Would you buy it?
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <IntentPill
              active={intent === "yes"}
              onClick={() => setIntent("yes")}
              label="Yes"
              icon={<Heart className="size-4 fill-current" />}
              className="border-emerald-200 bg-emerald-50 text-emerald-800"
            />
            <IntentPill
              active={intent === "maybe"}
              onClick={() => setIntent("maybe")}
              label="Maybe"
            />
            <IntentPill
              active={intent === "no"}
              onClick={() => setIntent("no")}
              label="No"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="feedback-more"
            className="text-sm font-bold text-neutral-black"
          >
            Tell us more
          </label>
          <div className="relative mt-2">
            <textarea
              id="feedback-more"
              value={text}
              maxLength={MAX_CHARS}
              onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
              rows={5}
              className="w-full resize-none rounded-2xl border border-neutral-border bg-neutral-white px-4 py-3 text-sm outline-none focus:border-primary-400"
            />
            <span className="pointer-events-none absolute bottom-3 right-4 text-xs text-neutral-placeholder">
              {text.length}/{MAX_CHARS}
            </span>
          </div>
        </div>

        <Button
          type="submit"
          variant="brand"
          className="h-12 w-full rounded-full font-bold"
          disabled={submitFeedback.isPending}
        >
          {submitFeedback.isPending ? "Submitting…" : "Submit feedback"}
        </Button>
      </form>
    </div>
  );
}

function IntentPill({
  active,
  onClick,
  label,
  icon,
  className,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors",
        active
          ? cn(
              "border-current",
              className ?? "border-primary-500 bg-primary-50 text-primary-700",
            )
          : "border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface",
      )}
    >
      {icon}
      {label}
    </button>
  );
}

export function LifestyleFeedbackThanksView({
  product,
}: {
  product: LifestyleProduct;
}) {
  const weeks = product.testedWeeks ?? 2;

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      <LifestylePageHeader
        backHref="/lifestyle"
        title="Your feedback"
        subtitle={`${product.name} • tested for ${weeks} weeks`}
      />

      <div className="dang-surface mt-6 bg-neutral-white p-4">
        <LifestyleProductRow
          name={product.name}
          meta={`Tested for ${weeks} weeks`}
          metaClassName="font-medium text-primary-600"
        />
      </div>

      <div className="mx-auto mt-10 max-w-md text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50 text-3xl">
          💜
        </span>
        <h2 className="mt-5 text-xl font-bold text-neutral-black">
          Thank you, truly
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-neutral-secondary">
          Your feedback goes straight to Ifedayo and the team. It is what decides
          what the next drop looks like.
        </p>
        <Button
          variant="brand"
          className="mt-6 h-12 w-full rounded-full font-bold"
          asChild
        >
          <Link href="/lifestyle">Back to Dang Lifestyle</Link>
        </Button>
      </div>
    </div>
  );
}