"use client";

import * as React from "react";
import Link from "next/link";
import {
  BarChart3,
  ChevronRight,
  CreditCard,
  Leaf,
  Pencil,
  Settings,
} from "lucide-react";

import { useJourneyTodayQuery } from "@/app/journey/api-requests";
import { useProfileCompletenessQuery } from "@/app/(app)/settings/api-requests/member-settings";
import { cn } from "@/lib/utils";

const QUICK_ACTIONS = [
  { href: "/profile/edit", label: "Edit Profile", icon: Pencil },
  { href: "/profile/business-card", label: "Business Space", icon: CreditCard },
  { href: "/history", label: "View Activity", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

export const ProfileAsideSelf = React.memo(function ProfileAsideSelf() {
  const journeyToday = useJourneyTodayQuery();
  const completenessQuery = useProfileCompletenessQuery();
  const pct = completenessQuery.data?.percent ?? 0;
  const items = completenessQuery.data?.items ?? [];

  return (
    <aside className="hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto rounded-[20px] bg-neutral-background py-4 xl:flex">
      <Link
        href="/journey"
        className="dang-surface flex items-center gap-3 bg-neutral-white p-4 transition-colors hover:bg-neutral-surface"
      >
        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Leaf className="size-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-bold text-neutral-black">My Journey</p>
          <p className="text-neutral-secondary">
            {journeyToday.isPending
              ? "Loading…"
              : `${journeyToday.data?.streak.activeDays ?? 0} active days · ${journeyToday.data?.streak.current ?? 0}-day streak · Private`}
          </p>
        </div>
        <ChevronRight className="size-4 shrink-0 text-neutral-placeholder" />
      </Link>

      <section className="dang-surface bg-neutral-white p-4">
        <h2 className="text-sm font-bold text-neutral-black">Quick Actions</h2>
        <ul className="mt-2">
          {QUICK_ACTIONS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex items-center gap-3 rounded-xl px-1 py-2.5 text-sm font-medium text-neutral-black transition-colors hover:bg-neutral-surface"
              >
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  <Icon className="size-4" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">{label}</span>
                <ChevronRight className="size-4 text-neutral-placeholder" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="dang-surface bg-neutral-white p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-neutral-black">Profile completeness</h2>
          <span className="text-sm font-bold text-primary-600">
            {completenessQuery.isPending ? "…" : `${pct}%`}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-border">
          <div
            className="h-full rounded-full bg-primary-500 transition-all"
            style={{
              width: completenessQuery.isPending ? "0%" : `${pct}%`,
            }}
          />
        </div>
        {completenessQuery.isPending ? (
          <div className="mt-4 h-24 animate-pulse rounded-lg bg-neutral-surface" />
        ) : items.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-secondary">
            You&apos;re all set for now.
          </p>
        ) : (
          <ul className="mt-4 space-y-2 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-2">
                <span
                  className={cn(
                    "inline-flex size-5 items-center justify-center rounded-full text-[10px] font-bold",
                    item.done
                      ? "bg-emerald-100 text-emerald-700"
                      : "border border-neutral-border text-neutral-placeholder",
                  )}
                >
                  {item.done ? "✓" : ""}
                </span>
                <span
                  className={
                    item.done ? "text-neutral-black" : "text-neutral-secondary"
                  }
                >
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
});