"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  Clock,
  FileText,
  Plus,
  Search,
} from "lucide-react";

import { HelpBreadcrumbs } from "@/components/help/help-breadcrumbs";
import { HelpRequestRow } from "@/components/help/help-request-row";
import { Button } from "@/components/ui/button";
import {
  filterRequests,
  getRequestSummary,
  parseRequestsTab,
  SUPPORT_REQUESTS,
  type RequestsTabFilter,
} from "@/lib/help-data";
import { cn } from "@/lib/utils";

const TABS: { id: RequestsTabFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "in_progress", label: "In Progress" },
  { id: "resolved", label: "Resolved" },
];

function tabCount(id: RequestsTabFilter) {
  if (id === "all") return SUPPORT_REQUESTS.length;
  if (id === "resolved")
    return SUPPORT_REQUESTS.filter((r) => r.status === "resolved").length;
  return SUPPORT_REQUESTS.filter(
    (r) =>
      r.status === "in_progress" ||
      r.status === "not_resolved" ||
      r.status === "requires_action"
  ).length;
}

export function HelpRequestsView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tab = parseRequestsTab(searchParams.get("tab"));
  const [query, setQuery] = React.useState("");
  const summary = getRequestSummary();
  const list = filterRequests(tab, query);

  const setTab = (id: RequestsTabFilter) => {
    const next = new URLSearchParams(searchParams.toString());
    if (id === "all") next.delete("tab");
    else next.set("tab", id);
    const q = next.toString();
    router.push(q ? `/help/requests?${q}` : "/help/requests");
  };

  return (
    <div className="w-full px-4 pb-10 pt-2 sm:px-6">
      <HelpBreadcrumbs
        items={[
          { label: "Help & Support", href: "/help" },
          { label: "My Requests" },
        ]}
        className="mb-4"
      />
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link
            href="/help"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white hover:bg-neutral-surface"
            aria-label="Back"
          >
            <ChevronLeft className="size-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">My Requests</h1>
            <p className="mt-1 text-sm text-neutral-secondary">
              Track and manage all your support requests.
            </p>
          </div>
        </div>
        <Button variant="brand" className="shrink-0 rounded-full" asChild>
          <Link href="/help/contact">
            <Plus className="size-4" />
            New Request
          </Link>
        </Button>
      </div>

      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        <KpiCard
          label="Total requests"
          value={summary.total}
          icon={FileText}
          tone="violet"
        />
        <KpiCard
          label="In progress"
          value={summary.inProgress}
          icon={Clock}
          tone="orange"
        />
        <KpiCard
          label="Resolved"
          value={summary.resolved}
          icon={CheckCircle2}
          tone="emerald"
        />
      </ul>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          className="flex gap-6 border-b border-neutral-border"
        >
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={cn(
                  "relative pb-3 text-sm font-medium",
                  active
                    ? "font-bold text-primary-600"
                    : "text-neutral-secondary"
                )}
              >
                {t.label} ({tabCount(t.id)})
                {active ? (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary-500" />
                ) : null}
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search requests..."
            className="w-full rounded-full border border-neutral-border py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary-400"
          />
        </div>
      </div>

      <ul className="mt-6 space-y-3">
        {list.map((r) => (
          <li key={r.id}>
            <HelpRequestRow request={r} />
          </li>
        ))}
        {list.length === 0 ? (
          <li className="rounded-2xl border border-dashed border-neutral-border py-12 text-center text-sm text-neutral-secondary">
            No requests match your filters.
          </li>
        ) : null}
      </ul>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  tone: "violet" | "orange" | "emerald";
}) {
  const bg = {
    violet: "bg-violet-100 text-violet-600",
    orange: "bg-orange-100 text-orange-600",
    emerald: "bg-emerald-100 text-emerald-600",
  }[tone];
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-neutral-border bg-neutral-white px-4 py-4">
      <span
        className={cn(
          "inline-flex size-11 items-center justify-center rounded-xl",
          bg
        )}
      >
        <Icon className="size-5" />
      </span>
      <span>
        <span className="block text-xs text-neutral-secondary">{label}</span>
        <span className="text-xl font-bold">{value}</span>
      </span>
    </li>
  );
}