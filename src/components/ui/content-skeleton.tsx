"use client";

import * as React from "react";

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