"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";

import {
  HistoryAsideCarryOnWatching,
  HistoryAsideKeepingTidy,
  HistoryAsideSavedFrom,
  HistoryAsideSelected,
  HistoryAsideTryTheseFirst,
  HistoryAsideWhatYouLikeMost,
  HistoryAsideYourHistory,
} from "@/components/history/history-aside-panels";
import { parseHistoryTab } from "@/lib/history-data";

type HistoryAsideProps = {
  selectionMode: boolean;
  selectedCount: number;
  showEmptyAside: boolean;
  onSelectRemove: () => void;
  onClearAll: () => void;
  onRemoveSelected: () => void;
  onClearSelection: () => void;
};

export function HistoryAside({
  selectionMode,
  selectedCount,
  showEmptyAside,
  onSelectRemove,
  onClearAll,
  onRemoveSelected,
  onClearSelection,
}: HistoryAsideProps) {
  const searchParams = useSearchParams();
  const tab = parseHistoryTab(searchParams.get("tab"));

  return (
    <aside className="hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto py-4 xl:flex">
      <HistoryAsideYourHistory tab={tab} />

      {selectionMode && tab === "bookmarks" ? (
        <HistoryAsideSelected
          count={selectedCount}
          onRemove={onRemoveSelected}
          onClearSelection={onClearSelection}
        />
      ) : showEmptyAside ? (
        <HistoryAsideTryTheseFirst />
      ) : (
        <>
          {tab === "bookmarks" ? (
            <>
              <HistoryAsideSavedFrom />
              <HistoryAsideKeepingTidy
                onSelectRemove={onSelectRemove}
                onClearAll={onClearAll}
              />
            </>
          ) : null}
          {tab === "videos" ? <HistoryAsideCarryOnWatching /> : null}
          {tab === "likes" ? <HistoryAsideWhatYouLikeMost /> : null}
        </>
      )}
    </aside>
  );
}