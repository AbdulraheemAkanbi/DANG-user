"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Search } from "lucide-react";

import { useHistoryUi } from "@/components/history/history-context";
import { HistoryEmptyState } from "@/components/history/history-empty-state";
import { HistoryModals } from "@/components/history/history-modals";
import { HistoryPostCard } from "@/components/history/history-post-card";
import { HistorySelectionBar } from "@/components/history/history-selection-bar";
import { HistorySortPopover } from "@/components/history/history-sort-popover";
import { HistoryTabBar } from "@/components/history/history-tab-bar";
import { Button } from "@/components/ui/button";
import {
  useLikedPostsInfiniteQuery,
  useSavedPostsInfiniteQuery,
} from "@/app/(app)/profile/api-requests/posts";
import type { HistoryShowFilter, HistorySortOrder } from "@/lib/history-data";
import {
  TAB_SUBTITLES,
  filterHistoryItems,
  parseHistoryTab,
} from "@/lib/history-data";
import { CommunityFeedSkeleton } from "@/components/ui/content-skeleton";
import Link from "next/link";
export function HistoryView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tab = parseHistoryTab(searchParams.get("tab"));
  const forceEmpty = searchParams.get("empty") === "1";

  const [order, setOrder] = React.useState<HistorySortOrder>("newest");
  const [show, setShow] = React.useState<HistoryShowFilter>("everything");
  const [query, setQuery] = React.useState("");

  const {
    selectionMode,
    setSelectionMode,
    selectedIds,
    toggleSelected,
    selectAll,
    clearSelection,
    showEmpty,
    removeModalOpen,
    setRemoveModalOpen,
    clearModalOpen,
    setClearModalOpen,
  } = useHistoryUi();

  const savedQuery = useSavedPostsInfiniteQuery({
    enabled: tab === "bookmarks" || tab === "videos",
  });
  const likedQuery = useLikedPostsInfiniteQuery({
    enabled: tab === "likes" || tab === "videos",
  });

  const rawItems = React.useMemo(() => {
    if (tab === "bookmarks") {
      return savedQuery.data?.pages.flatMap((p) => p.items) ?? [];
    }
    if (tab === "likes") {
      return likedQuery.data?.pages.flatMap((p) => p.items) ?? [];
    }
    const merged = [
      ...(savedQuery.data?.pages.flatMap((p) => p.items) ?? []),
      ...(likedQuery.data?.pages.flatMap((p) => p.items) ?? []),
    ];
    const seen = new Set<string>();
    return merged.filter((item) => {
      const video =
        item.hasVideo
        || item.post.contentType === "VIDEO"
        || Boolean(item.post.hasMedia && item.post.mediaUrl);
      if (!video) return false;
      if (seen.has(item.post.id)) return false;
      seen.add(item.post.id);
      return true;
    });
  }, [tab, savedQuery.data?.pages, likedQuery.data?.pages]);

  const loading =
    (tab === "bookmarks" && savedQuery.isPending)
    || (tab === "likes" && likedQuery.isPending)
    || (tab === "videos" && (savedQuery.isPending || likedQuery.isPending));

  const isEmpty =
    forceEmpty || showEmpty || (!loading && rawItems.length === 0);

  const filtered = filterHistoryItems(rawItems, order, show).filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.post.body.toLowerCase().includes(q) ||
      item.post.author.name.toLowerCase().includes(q) ||
      item.post.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const subtitle = isEmpty
    ? TAB_SUBTITLES[tab].empty
    : selectionMode && tab === "bookmarks"
      ? `${selectedIds.size} of ${rawItems.length} selected`
      : TAB_SUBTITLES[tab].filled;

  const searchPlaceholder =
    tab === "bookmarks"
      ? "Search your bookmarks"
      : tab === "videos"
        ? "Search videos you have watched"
        : "Search posts you liked";

  React.useEffect(() => {
    clearSelection();
    setSelectionMode(false);
  }, [tab, clearSelection, setSelectionMode]);

  return (
  <div className="min-h-full w-full bg-neutral-background pb-8">
    <div className="pt-4 sm:pt-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-black">
            History
          </h1>
          <p className="mt-0.5 text-sm text-neutral-placeholder">{subtitle}</p>
        </div>
        {!isEmpty ? (
          <HistorySortPopover
            order={order}
            show={show}
            onOrderChange={setOrder}
            onShowChange={setShow}
          />
        ) : null}
      </div>

      <HistoryTabBar tab={tab} className="mt-5" />
    </div>

    {selectionMode && tab === "bookmarks" && !isEmpty ? (
      <div className="mt-4">
        <HistorySelectionBar
          count={selectedIds.size}
          onSelectAll={() => selectAll(filtered.map((i) => i.id))}
          onRemove={() => setRemoveModalOpen(true)}
          onClose={clearSelection}
        />
      </div>
    ) : null}

    {!isEmpty ? (
      <>
        <div className="mt-4 flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-11 w-full rounded-full border border-neutral-border bg-neutral-white pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-neutral-placeholder focus:border-primary-500"
            />
          </div>
          {tab === "bookmarks" ? (
            <Button
              type="button"
              variant="outline"
              className="h-11 shrink-0 gap-1.5 rounded-full border-neutral-border px-4 font-bold"
              onClick={() => setSelectionMode(!selectionMode)}
            >
              <Check className="size-4" />
              Select
            </Button>
          ) : null}
        </div>
        <p className="mt-2 text-right">
          <Link
            href={`/history/search?tab=${tab}`}
            className="text-xs font-medium text-primary-500 hover:text-primary-600"
          >
            Advanced search
          </Link>
        </p>
      </>
    ) : null}

    <div className="mt-4">
      {loading && !forceEmpty && !showEmpty ? (
        <CommunityFeedSkeleton />
      ) : null}
      {isEmpty ? (
        <HistoryEmptyState tab={tab} />
      ) : (
        <ul className="space-y-4">
          {filtered.map((item) => (
            <li key={item.id}>
              <HistoryPostCard
                item={item}
                tab={tab}
                selectable={selectionMode && tab === "bookmarks"}
                selected={selectedIds.has(item.id)}
                onToggleSelect={() => toggleSelected(item.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>

    {!isEmpty && filtered.length > 0 && (savedQuery.hasNextPage || likedQuery.hasNextPage) ? (
      <Button
        type="button"
        variant="outline"
        className="mt-6 h-11 w-full rounded-full border-neutral-border font-bold"
        disabled={savedQuery.isFetchingNextPage || likedQuery.isFetchingNextPage}
        onClick={() => {
          if (tab === "bookmarks" || tab === "videos") {
            if (savedQuery.hasNextPage) void savedQuery.fetchNextPage();
          }
          if (tab === "likes" || tab === "videos") {
            if (likedQuery.hasNextPage) void likedQuery.fetchNextPage();
          }
        }}
      >
        {savedQuery.isFetchingNextPage || likedQuery.isFetchingNextPage
          ? "Loading…"
          : "Load more"}
      </Button>
    ) : null}

    <HistoryModals
      removeOpen={removeModalOpen}
      removeCount={selectedIds.size}
      onRemoveOpenChange={setRemoveModalOpen}
      onConfirmRemove={clearSelection}
      clearOpen={clearModalOpen}
      onClearOpenChange={setClearModalOpen}
      onConfirmClear={() => {
        router.push("/history?empty=1");
        clearSelection();
      }}
    />

  </div>
  );
}