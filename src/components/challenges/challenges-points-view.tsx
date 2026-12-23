"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, History } from "lucide-react";

import {
  useRewardsEarningQuery,
  useRewardsHistoryQuery,
} from "@/app/rewards/api-requests";
import {
  ChallengesAsideJulyBadge,
  ChallengesAsideTopMonth,
} from "@/components/challenges/challenges-aside-panels";
import { useChallengesStats } from "@/components/challenges/use-challenges-stats";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Sparkles } from "lucide-react";

const HISTORY_PAGE_SIZE = 20;

export function ChallengesPointsView() {
  const searchParams = useSearchParams();
  const { stats } = useChallengesStats();
  const earning = useRewardsEarningQuery();
  const [historyPage, setHistoryPage] = React.useState(1);
  const history = useRewardsHistoryQuery(historyPage, HISTORY_PAGE_SIZE);
  const [historyItems, setHistoryItems] = React.useState<
    NonNullable<typeof history.data>["items"]
  >([]);

  React.useEffect(() => {
    if (!history.data) return;
    setHistoryItems((prev) => {
      if (historyPage === 1) return history.data.items;
      const existing = new Set(prev.map((e) => e.id));
      const next = history.data.items.filter((e) => !existing.has(e.id));
      return [...prev, ...next];
    });
  }, [history.data, historyPage]);

  const backHref = searchParams.toString()
    ? `/challenges?${searchParams.toString()}`
    : "/challenges";
  const query = searchParams.toString();
  const monthLabel = stats.monthLabel ?? "this month";
  const earnRows = earning.data?.actions ?? [];

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      <div className="flex items-start justify-between gap-4 pt-2 sm:pt-4">
        <div className="flex items-start gap-3">
          <Link
            href={backHref}
            className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border bg-neutral-white"
            aria-label="Back"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold sm:text-2xl">How points work</h1>
            <p className="text-sm text-neutral-secondary">
              Opened from your points card
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neutral-border bg-neutral-white px-3 py-1.5 text-sm font-bold">
          {stats.streak} 🔥
        </span>
      </div>

      <Link
        href="/challenges/points"
        className="mt-6 block overflow-hidden rounded-2xl bg-gradient-to-br from-[#5B6FD4] via-[#6660E0] to-[#4A5CC4] p-6 text-white"
      >
        <p className="text-[10px] font-bold uppercase tracking-wider text-white/80">
          Your points
        </p>
        <p className="mt-2 text-4xl font-bold tabular-nums">
          {stats.allTimePoints.toLocaleString()}
        </p>
        <p className="mt-2 text-sm text-white/85">
          {stats.allTimePoints.toLocaleString()} all time • {stats.monthPoints}{" "}
          of them earned in {monthLabel}
        </p>
      </Link>

      <p className="mt-8 text-sm font-bold text-neutral-black">
        Three different things
      </p>
      <div className="mt-3 grid gap-3">
        {[
          { icon: "🔥", title: "Your streak", body: "Days in a row you have checked in." },
          { icon: "⭐", title: "Your points", body: "Everything you do adds up." },
          { icon: "🎯", title: "Your challenges", body: "Three small goals a day." },
        ].map((card) => (
          <div
            key={card.title}
            className="dang-surface flex items-center gap-3 bg-neutral-white p-4"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-neutral-surface text-lg">
              {card.icon}
            </span>
            <div className="flex flex-col">
              <p className="text-sm font-bold">{card.title}</p>
              <p className="mt-1 text-xs text-neutral-secondary">{card.body}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm font-bold text-neutral-black">
        What earns points
      </p>
      {earning.isPending ? (
        <p className="mt-3 text-sm text-neutral-secondary">Loading rules…</p>
      ) : null}
      {earnRows.length === 0 && !earning.isPending ? (
        <EmptyState
          className="mt-2"
          compact
          icon={Sparkles}
          title="No point rules yet"
          description="Earning rules will show here when they're available."
        />
      ) : (
        <ul className="mt-3 divide-y divide-neutral-border rounded-2xl border border-neutral-border bg-neutral-white">
          {earnRows.map((row) => (
            <li
              key={row.id}
              className="flex items-center gap-3 px-4 py-3.5"
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-lg ${row.iconBg}`}
              >
                {row.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-neutral-black">{row.title}</p>
                <p className="text-xs text-neutral-secondary">{row.cap}</p>
              </div>
              <span className="text-sm font-bold text-primary-600">
                +{row.points}
              </span>
            </li>
          ))}
        </ul>
      )}

      <>
          <p className="mt-8 text-sm font-bold text-neutral-black">
            Recent activity
          </p>
          {history.isPending && historyPage === 1 ? (
            <p className="mt-3 text-sm text-neutral-secondary">
              Loading history…
            </p>
          ) : null}
          {historyItems.length === 0 && !history.isPending ? (
            <EmptyState
              className="mt-2"
              compact
              icon={History}
              title="No points history yet"
              description="When you earn or spend points, each change will show up here."
            />
          ) : (
            <ul className="mt-3 divide-y divide-neutral-border rounded-2xl border border-neutral-border bg-neutral-white">
              {historyItems.map((entry) => (
                <li key={entry.id} className="px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-neutral-black">
                        {entry.title}
                      </p>
                      {entry.createdAt ? (
                        <p className="text-xs text-neutral-secondary">
                          {formatHistoryDate(entry.createdAt)}
                        </p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-sm font-bold text-primary-600">
                      {entry.points >= 0 ? "+" : ""}
                      {entry.points}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {historyItems.length > 0 && history.data?.hasNextPage ? (
            <Button
              type="button"
              variant="outline"
              className="mt-4 h-11 w-full rounded-full font-bold"
              disabled={history.isFetching}
              onClick={() => setHistoryPage((p) => p + 1)}
            >
              {history.isFetching ? "Loading…" : "Load more activity"}
            </Button>
          ) : null}
      </>

      <div className="mt-10 space-y-4 xl:hidden">
        <ChallengesAsideTopMonth stats={stats} searchQuery={query} />
        <ChallengesAsideJulyBadge stats={stats} />
      </div>
    </div>
  );
}

function formatHistoryDate(raw: string) {
  const d = new Date(raw.includes("T") ? raw : `${raw}T12:00:00`);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}