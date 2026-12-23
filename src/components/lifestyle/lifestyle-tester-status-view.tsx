"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useMyTesterApplicationsQuery } from "@/app/(app)/lifestyle/api-requests/perks";
import { LifestylePageHeader } from "@/components/lifestyle/lifestyle-shared";
import { FlaskConical } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import type { NormalizedTesterApplication } from "@/types/perks";

type StatusState = "received" | "rejected" | "selected";

function applicationToState(app: NormalizedTesterApplication): StatusState {
  if (app.uiStatus === "rejected") return "rejected";
  if (app.uiStatus === "selected" || app.uiStatus === "due" || app.uiStatus === "sent") {
    return "selected";
  }
  return "received";
}

function parseState(value: string | null): StatusState | null {
  if (value === "rejected" || value === "selected" || value === "received") {
    return value;
  }
  return null;
}

export function LifestyleTesterStatusView() {
  const searchParams = useSearchParams();
  const queryState = parseState(searchParams.get("state"));
  const applicationId = searchParams.get("applicationId");
  const { data: applications = [], isPending } = useMyTesterApplicationsQuery();

  const active = React.useMemo(() => {
    if (applicationId) {
      return applications.find((a) => a.id === applicationId) ?? applications[0];
    }
    return applications[0];
  }, [applications, applicationId]);

  const state = queryState ?? (active ? applicationToState(active) : "received");
  const dropTitle = active?.dropTitle ?? "Your application";

  const headerSubtitle =
    state === "rejected"
      ? dropTitle
      : state === "selected"
        ? dropTitle
        : "Application received";

  if (isPending) {
    return (
      <div className="min-h-full w-full bg-neutral-background pb-12">
        <div className="mx-auto mt-8 h-64 max-w-lg animate-pulse rounded-2xl bg-neutral-surface" />
      </div>
    );
  }

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      <LifestylePageHeader
        backHref="/lifestyle"
        title="Become a tester"
        subtitle={headerSubtitle}
      />

      <div className="mx-auto mt-8 max-w-lg">
        {applications.length === 0 ? <EmptyApplicationsCard /> : null}
        {applications.length > 0 && state === "received" ? (
          <ReceivedCard dropTitle={dropTitle} />
        ) : null}
        {applications.length > 0 && state === "rejected" ? (
          <RejectedCard />
        ) : null}
        {applications.length > 0 && state === "selected" ? (
          <SelectedCard
            dropTitle={dropTitle}
            feedbackHref={active?.writeHref}
          />
        ) : null}
      </div>
    </div>
  );
}

function EmptyApplicationsCard() {
  return (
    <div className="rounded-2xl border border-neutral-border bg-neutral-white">
      <EmptyState
        icon={FlaskConical}
        title="No applications yet"
        description="Apply from the Lifestyle hub when a drop is open for testers."
        actions={
          <Button variant="brand" className="h-12 w-full rounded-full font-bold" asChild>
            <Link href="/lifestyle">Back to Dang Lifestyle</Link>
          </Button>
        }
      />
    </div>
  );
}

function ReceivedCard({ dropTitle }: { dropTitle: string }) {
  return (
    <div className="bg-transparent px-6 py-8 text-center sm:px-8 sm:py-10">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-50 text-3xl">
        📬
      </span>
      <h2 className="mt-5 text-xl font-bold text-neutral-black">
        You&apos;re on the list
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-neutral-secondary">
        Your tester application for{" "}
        <span className="font-semibold text-neutral-black">{dropTitle}</span> is in.
        Ifedayo&apos;s team reviews applications for each drop. If you are picked, you
        will hear from us right here.
      </p>
      <div className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-left">
        <p className="flex items-center gap-2 text-sm font-bold text-neutral-black">
          <span aria-hidden>⏳</span>
          Status: under review
        </p>
        <p className="mt-1 text-xs text-neutral-secondary">
          Testers are chosen per product drop
        </p>
      </div>
      <Button
        variant="brand"
        className="mt-6 h-12 w-full rounded-full font-bold"
        asChild
      >
        <Link href="/lifestyle">Back to Dang Lifestyle</Link>
      </Button>
    </div>
  );
}

function RejectedCard() {
  const tips = [
    { emoji: "🔥", text: "Keep your streak going" },
    { emoji: "💬", text: "Stay active in your Spaces" },
    { emoji: "✍️", text: "Complete your profile" },
  ];
  return (
    <div className="bg-transparent px-6 py-8 text-center sm:px-8 sm:py-10">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50 text-3xl">
        🌱
      </span>
      <h2 className="mt-5 text-xl font-bold text-neutral-black">
        Not this round
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-neutral-secondary">
        This drop&apos;s testers have been chosen and it was not your turn this
        time. Your application stays active for future drops.
      </p>
      <div className="mt-6 rounded-2xl bg-primary-50 p-4 text-left">
        <p className="text-xs font-bold uppercase tracking-wide text-neutral-secondary">
          Boost your chances
        </p>
        <ul className="mt-3 space-y-2">
          {tips.map((tip) => (
            <li key={tip.text} className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-white text-lg">
                {tip.emoji}
              </span>
              <span className="text-sm font-medium text-neutral-black">
                {tip.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <Button
        variant="brand"
        className="mt-6 h-12 w-full rounded-full font-bold"
        asChild
      >
        <Link href="/lifestyle">Back to Dang Lifestyle</Link>
      </Button>
    </div>
  );
}

function SelectedCard({
  dropTitle,
  feedbackHref,
}: {
  dropTitle: string;
  feedbackHref?: string;
}) {
  return (
    <div className="bg-transparent px-6 py-8 text-center sm:px-8 sm:py-10">
      <p className="text-2xl" aria-hidden>
        ✨ 💜 🎉
      </p>
      <span className="mx-auto mt-2 flex size-20 items-center justify-center rounded-full bg-primary-50 text-4xl">
        🎉
      </span>
      <h2 className="mt-5 text-xl font-bold text-neutral-black">
        You&apos;ve been selected!
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-neutral-secondary">
        You are testing{" "}
        <span className="font-semibold text-neutral-black">{dropTitle}</span>. It is on
        its way, and we will let you know the moment it ships.
      </p>
      <div className="mt-6 rounded-2xl bg-primary-50 p-4 text-left">
        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-secondary">
          What happens next
        </p>
        <ol className="mt-3 space-y-3">
          <li className="flex items-start gap-3 text-sm text-neutral-black">
            <span className="text-lg">📦</span>
            <span>Product ships to your address</span>
          </li>
          <li className="flex items-start gap-3 text-sm text-neutral-black">
            <span className="text-lg">💬</span>
            <span>Share feedback here after 2 weeks</span>
          </li>
        </ol>
      </div>
      {feedbackHref ? (
        <Button
          variant="outline"
          className={cn("mt-4 h-12 w-full rounded-full font-bold")}
          asChild
        >
          <Link href={feedbackHref}>Write feedback</Link>
        </Button>
      ) : null}
      <Button
        variant="brand"
        className={cn("mt-4 h-12 w-full rounded-full font-bold")}
        asChild
      >
        <Link href="/lifestyle">Got it</Link>
      </Button>
    </div>
  );
}