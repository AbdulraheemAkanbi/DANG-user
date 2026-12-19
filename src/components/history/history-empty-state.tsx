"use client";

import * as React from "react";
import Link from "next/link";
import { Bookmark, Heart, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { HistoryTabId } from "@/lib/history-data";
import { EMPTY_STATE_COPY } from "@/lib/history-data";
import { cn } from "@/lib/utils";

const ICONS: Record<HistoryTabId, React.ComponentType<{ className?: string }>> = {
  bookmarks: Bookmark,
  videos: Play,
  likes: Heart,
};

export function HistoryEmptyState({ tab }: { tab: HistoryTabId }) {
  const copy = EMPTY_STATE_COPY[tab];
  const Icon = ICONS[tab];

  return (
    <div className="mx-auto mt-6 max-w-lg bg-transparent px-6 py-10 text-center sm:px-10">
      <div
        className={cn(
          "mx-auto flex size-16 items-center justify-center rounded-full",
          tab === "likes" ? "bg-secondary-50" : "bg-primary-50"
        )}
      >
        <Icon
          className={cn(
            "size-8",
            tab === "likes" ? "text-secondary-500" : "text-primary-500"
          )}
        />
      </div>
      <h2 className="mt-5 text-xl font-bold text-neutral-black">{copy.title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-neutral-secondary">
        {copy.body}
      </p>
      <div className="mt-6 flex flex-col gap-2">
        <Button variant="brand" className="h-11 w-full rounded-full font-bold" asChild>
          <Link href="/home">{copy.primary}</Link>
        </Button>
        <Button
          variant="outline"
          className="h-11 w-full rounded-full border-neutral-border font-bold"
          asChild
        >
          <Link href="/spaces">{copy.secondary}</Link>
        </Button>
      </div>
    </div>
  );
}