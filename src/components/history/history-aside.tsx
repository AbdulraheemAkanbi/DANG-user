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
    <aside className="flex w-full flex-col gap-4 py-4">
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