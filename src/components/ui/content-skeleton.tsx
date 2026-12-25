"use client";

import * as React from "react";

import {
  profileBusinessArchivesGrid,
  profileBusinessArchivesHelpAside,
  profileBusinessStackHelpFirst,
  profileBusinessStackMainSecond,
} from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

function Bone({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-neutral-surface", className)}
      aria-hidden
    />
  );
}

export function PostCardSkeleton({ className }: { className?: string }) {
  return (
    <article
      className={cn(
        "dang-surface bg-neutral-white px-4 py-4 sm:px-5",
        className,
      )}
    >
      <div className="flex gap-3">
        <Bone className="size-10 shrink-0 rounded-full sm:size-11" />
        <div className="min-w-0 flex-1 space-y-2">
          <Bone className="h-4 w-2/5 max-w-[180px]" />
          <Bone className="h-3 w-1/4 max-w-[100px]" />
        </div>
      </div>
      <Bone className="mt-3 h-4 w-full" />
      <Bone className="mt-2 h-4 w-11/12" />
      <div className="mt-4 flex gap-4">
        <Bone className="h-4 w-12" />
        <Bone className="h-4 w-12" />
        <Bone className="h-4 w-12" />
      </div>
    </article>
  );
}

export function CommunityFeedSkeleton() {
  return (
    <div className="flex flex-col gap-3 py-4 sm:py-5">
      <PostCardSkeleton />
      <PostCardSkeleton />
      <PostCardSkeleton />
    </div>
  );
}

/** Right rail on `/posts/:id` while author profile loads. */
export function PostThreadAsideSkeleton() {
  return (
    <>
      <section className="dang-surface bg-neutral-white p-4">
        <div className="flex items-start gap-3">
          <Bone className="size-14 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Bone className="h-4 w-2/3 max-w-[160px]" />
            <Bone className="h-3 w-1/2 max-w-[120px]" />
            <Bone className="h-3 w-full max-w-[200px]" />
          </div>
        </div>
        <Bone className="mt-4 h-9 w-full rounded-full" />
      </section>
      <section className="dang-surface bg-neutral-white p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <Bone className="h-4 w-32" />
          <Bone className="h-4 w-16" />
        </div>
        <ul className="space-y-3">
          {[0, 1, 2].map((i) => (
            <li key={`post-aside-space-sk-${i}`} className="flex items-center gap-3">
              <Bone className="size-12 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 space-y-2 py-0.5">
                <Bone className="h-4 w-3/4 max-w-[180px]" />
                <Bone className="h-3 w-1/2 max-w-[120px]" />
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="dang-surface bg-neutral-white p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <Bone className="h-4 w-28" />
          <Bone className="h-4 w-14" />
        </div>
        <Bone className="h-8 w-full rounded-lg" />
      </section>
    </>
  );
}

export function PostThreadSkeleton() {
  return (
    <section className="flex flex-col gap-2 py-4 sm:py-5">
      <PostCardSkeleton />
      <article className="dang-surface bg-neutral-white px-4 py-4 sm:px-5">
        <div className="flex gap-3">
          <Bone className="size-10 shrink-0 rounded-full" />
          <Bone className="h-11 min-w-0 flex-1 rounded-full" />
          <Bone className="hidden h-11 w-20 shrink-0 rounded-full sm:block" />
        </div>
      </article>
      <RepliesSkeleton rows={3} />
    </section>
  );
}

export function RepliesSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-2 px-1">
      <div className="flex items-center justify-between gap-3 pb-1">
        <Bone className="h-4 w-24" />
        <Bone className="h-4 w-28" />
      </div>
      <ul className="flex flex-col gap-2">
        {Array.from({ length: rows }, (_, i) => (
          <li key={`reply-sk-${i}`} className="dang-surface bg-neutral-white p-4">
            <div className="flex gap-3">
              <Bone className="size-9 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Bone className="h-3 w-1/3 max-w-[140px]" />
                <Bone className="h-4 w-full" />
                <Bone className="h-4 w-4/5" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HelpRequestRowSkeleton() {
  return (
    <li className="flex items-center gap-4 rounded-2xl border border-neutral-border bg-neutral-white px-4 py-4">
      <Bone className="size-11 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 space-y-2">
        <Bone className="h-3 w-20 max-w-[100px]" />
        <Bone className="h-4 w-3/4 max-w-[280px]" />
        <Bone className="h-3 w-1/2 max-w-[200px]" />
      </div>
      <Bone className="hidden h-7 w-24 shrink-0 rounded-full sm:block" />
    </li>
  );
}

export function HelpRequestsKpiSkeleton() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <li
          key={`help-kpi-sk-${i}`}
          className="flex items-center gap-3 rounded-2xl border border-neutral-border bg-neutral-white px-4 py-4"
        >
          <Bone className="size-11 shrink-0 rounded-xl" />
          <div className="space-y-2">
            <Bone className="h-3 w-20" />
            <Bone className="h-7 w-10" />
          </div>
        </li>
      ))}
    </>
  );
}

export function HelpRequestsListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <ul className="mt-6 space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <HelpRequestRowSkeleton key={`help-req-sk-${i}`} />
      ))}
    </ul>
  );
}

export function HelpTopicPageSkeleton() {
  return (
    <div className="w-full pb-10 pt-2">
      <Bone className="mb-4 h-4 w-56 max-w-full" />
      <div className="flex items-start gap-3">
        <Bone className="size-10 shrink-0 rounded-full" />
        <Bone className="size-12 shrink-0 rounded-2xl" />
        <div className="min-w-0 flex-1 space-y-2 pt-0.5">
          <Bone className="h-8 w-2/3 max-w-sm" />
          <Bone className="h-4 w-full max-w-md" />
        </div>
      </div>
      <Bone className="mt-6 h-12 w-full rounded-full" />
      <ul className="mt-6 space-y-3">
        {Array.from({ length: 5 }, (_, i) => (
          <li key={`help-topic-faq-sk-${i}`}>
            <Bone className="h-[72px] w-full rounded-2xl" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HelpHubCategoriesSkeleton() {
  return (
    <ul className="mt-3 grid gap-2 sm:mt-4 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3 lg:gap-4">
      {Array.from({ length: 6 }, (_, i) => (
        <li
          key={`help-cat-sk-${i}`}
          className="rounded-[20px] border border-neutral-border bg-neutral-white p-5"
        >
          <Bone className="size-11 rounded-xl" />
          <Bone className="mt-3 h-5 w-2/3" />
          <Bone className="mt-2 h-4 w-full" />
          <Bone className="mt-3 h-4 w-28" />
        </li>
      ))}
    </ul>
  );
}

export function HelpHubRecentRequestsSkeleton() {
  return (
    <ul className="mt-4 space-y-3">
      {Array.from({ length: 2 }, (_, i) => (
        <li key={`help-recent-sk-${i}`} className="flex justify-between gap-3 py-1">
          <div className="min-w-0 flex-1 space-y-2">
            <Bone className="h-4 w-3/4 max-w-[220px]" />
            <Bone className="h-3 w-24" />
          </div>
          <Bone className="h-7 w-20 shrink-0 rounded-full" />
        </li>
      ))}
    </ul>
  );
}

export function HelpTicketDetailSkeleton() {
  return (
    <div className="mx-auto w-full px-1 pb-10 pt-2">
      <Bone className="mb-4 h-4 w-64" />
      <Bone className="h-10 w-48" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <Bone className="h-64 w-full rounded-[20px]" />
        <Bone className="hidden h-[420px] w-full rounded-[20px] lg:block" />
      </div>
    </div>
  );
}

function BusinessCardGradientBone() {
  return (
    <div
      className="relative flex h-[300px] w-full flex-col justify-between overflow-hidden rounded-[20px] bg-neutral-surface p-5 sm:p-6"
      aria-hidden
    >
      <div className="flex items-start justify-between gap-3">
        <Bone className="h-4 w-12 bg-white/20" />
        <Bone className="size-[52px] rounded-xl bg-white/25" />
      </div>
      <div className="flex flex-1 items-end gap-4">
        <Bone className="size-[98px] shrink-0 rounded-full bg-white/25" />
        <div className="min-w-0 flex-1 space-y-2 pb-1">
          <Bone className="h-7 w-4/5 max-w-[220px] bg-white/25" />
          <Bone className="h-4 w-2/5 max-w-[140px] bg-white/20" />
          <Bone className="h-4 w-3/5 max-w-[180px] bg-white/20" />
        </div>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="flex gap-2">
          <Bone className="h-6 w-16 rounded-full bg-white/25" />
          <Bone className="h-6 w-20 rounded-full bg-white/25" />
        </div>
        <Bone className="h-3 w-24 bg-white/15" />
      </div>
    </div>
  );
}

/** Main hub: gradient card + self rail (Reach me / insights) or other-member reach grid. */
export function BusinessCardHubSkeleton({ isSelf = true }: { isSelf?: boolean }) {
  return (
    <div
      className={cn(
        "mt-6 w-full min-w-0 px-1 sm:px-2",
        isSelf &&
          "mx-auto w-full lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-start lg:gap-10",
        !isSelf && "max-w-none",
      )}
      aria-busy
      aria-label="Loading business cards"
    >
      <div className="min-w-0">
        <BusinessCardGradientBone />
        {isSelf ? (
          <>
            <div className="mt-4 flex items-center gap-2">
              <Bone className="h-11 flex-1 rounded-full" />
              <Bone className="h-11 flex-1 rounded-full" />
              <Bone className="size-11 shrink-0 rounded-full" />
            </div>
            <div className="mt-6 flex items-center justify-center gap-4">
              <Bone className="size-10 rounded-full" />
              <Bone className="h-2.5 w-16 rounded-full" />
              <Bone className="size-10 rounded-full" />
            </div>
            <Bone className="mt-5 h-[52px] w-full rounded-2xl" />
          </>
        ) : (
          <>
            <div className="mt-6 flex items-center justify-center gap-4">
              <Bone className="size-10 rounded-full" />
              <Bone className="h-2.5 w-16 rounded-full" />
              <Bone className="size-10 rounded-full" />
            </div>
            <Bone className="mt-10 h-3 w-24" />
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, i) => (
                <li
                  key={`biz-contact-sk-${i}`}
                  className="flex items-center gap-3 rounded-2xl border border-neutral-border bg-neutral-white p-4"
                >
                  <Bone className="size-16 shrink-0 rounded-2xl" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Bone className="h-3 w-16" />
                    <Bone className="h-4 w-32" />
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 space-y-3 xl:hidden">
              <Bone className="h-12 w-full rounded-full" />
              <Bone className="h-12 w-full rounded-full" />
            </div>
          </>
        )}
      </div>
      {isSelf ? (
        <aside className="mt-10 w-full max-w-[460px] min-w-0 space-y-8 lg:mt-0">
          <section>
            <Bone className="h-3 w-20" />
            <div className="dang-surface mt-4 divide-y divide-neutral-border overflow-hidden rounded-[20px] bg-neutral-white">
              {Array.from({ length: 4 }, (_, i) => (
                <div
                  key={`reach-sk-${i}`}
                  className="flex items-center gap-3 px-4 py-4 sm:px-5"
                >
                  <Bone className="size-12 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Bone className="h-3 w-14" />
                    <Bone className="h-4 w-28" />
                  </div>
                  <Bone className="size-4 shrink-0 rounded-sm" />
                </div>
              ))}
            </div>
          </section>
          <section className="dang-surface bg-neutral-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <Bone className="h-4 w-28" />
              <Bone className="h-3 w-20" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }, (_, i) => (
                <Bone key={`insight-sk-${i}`} className="h-[88px] rounded-2xl" />
              ))}
            </div>
          </section>
        </aside>
      ) : null}
    </div>
  );
}

export function BusinessCardRouteSkeleton({ isSelf = true }: { isSelf?: boolean }) {
  return (
    <div className="min-h-full w-full bg-neutral-background px-1 pb-10 pt-0 sm:px-2">
      <header className="px-1 pt-4 sm:px-2 sm:pt-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2">
            <Bone className="mt-0.5 size-10 shrink-0 rounded-full" />
            <div className="min-w-0 space-y-2">
              <Bone className="h-8 w-44 max-w-full sm:w-52" />
              <Bone className="h-4 w-full max-w-md" />
            </div>
          </div>
          {isSelf ? <Bone className="h-10 w-36 shrink-0 rounded-full" /> : null}
        </div>
      </header>
      <BusinessCardHubSkeleton isSelf={isSelf} />
    </div>
  );
}

export function BusinessCardArchivesSkeleton() {
  return (
    <div className={cn("mt-6 px-1 sm:px-2", profileBusinessArchivesGrid)}>
      <section
        className={cn(
          "dang-surface h-fit w-full min-w-0 self-start overflow-hidden rounded-[20px] bg-neutral-white",
          profileBusinessStackMainSecond,
        )}
      >
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={`arch-row-sk-${i}`}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-border px-4 py-4 last:border-0 sm:px-5 sm:py-5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Bone className="size-11 shrink-0 rounded-xl" />
              <div className="min-w-0 space-y-2">
                <Bone className="h-4 w-36 max-w-full" />
                <Bone className="h-3 w-28" />
              </div>
            </div>
            <div className="flex gap-2">
              <Bone className="h-10 w-24 rounded-full" />
              <Bone className="size-10 rounded-full" />
            </div>
          </div>
        ))}
      </section>
      <div
        className={cn(
          "dang-surface h-fit self-start rounded-[20px] bg-neutral-white p-5",
          profileBusinessStackHelpFirst,
          profileBusinessArchivesHelpAside,
        )}
      >
        <div className="flex items-center gap-3">
          <Bone className="size-10 shrink-0 rounded-xl" />
          <Bone className="h-5 w-40" />
        </div>
        <ul className="mt-4 space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <li key={`arch-help-sk-${i}`} className="flex gap-2.5">
              <Bone className="size-5 shrink-0 rounded-full" />
              <Bone className="h-4 min-w-0 flex-1" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function BusinessCardEditorSkeleton() {
  return (
    <div
      className="mt-6 space-y-6 px-1 sm:px-2"
      aria-busy
      aria-label="Loading business"
    >
      <Bone className="h-[280px] w-full max-w-2xl rounded-[20px]" />
      {Array.from({ length: 6 }, (_, i) => (
        <div key={`editor-field-sk-${i}`} className="space-y-2">
          <Bone className="h-3 w-24" />
          <Bone className="h-11 w-full max-w-2xl rounded-xl" />
        </div>
      ))}
      <Bone className="h-11 w-full max-w-xs rounded-full" />
    </div>
  );
}

export function SpaceDetailSkeleton() {
  return (
    <div className="min-w-0 flex-1 bg-neutral-background">
      <Bone className="h-12 w-full rounded-none sm:h-14" />
      <Bone className="h-[140px] w-full rounded-none sm:h-[180px]" />
      <div className="space-y-2 bg-neutral-white px-4 py-4 sm:px-5">
        <Bone className="h-7 w-2/3 max-w-xs" />
        <Bone className="h-4 w-1/3 max-w-[120px]" />
        <Bone className="h-4 w-full max-w-md" />
        <Bone className="h-4 w-24" />
      </div>
      <div className="flex border-b border-neutral-border">
        {[0, 1, 2].map((i) => (
          <div key={`tab-sk-${i}`} className="flex-1 py-3">
            <Bone className="mx-auto h-4 w-16" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <Bone className="h-28 w-full rounded-2xl" />
        <Bone className="h-36 w-full rounded-2xl" />
        <PostCardSkeleton />
      </div>
    </div>
  );
}