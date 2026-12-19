"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";

import { useHistoryUi } from "@/components/history/history-context";
import { HistoryAside } from "@/components/history/history-aside";
import { parseHistoryTab } from "@/lib/history-data";

export function HistoryAsideConnected() {
  const searchParams = useSearchParams();
  const forceEmpty = searchParams.get("empty") === "1";
  const tab = parseHistoryTab(searchParams.get("tab"));

  const {
    selectionMode,
    selectedIds,
    setSelectionMode,
    setRemoveModalOpen,
    setClearModalOpen,
    clearSelection,
    showEmpty,
  } = useHistoryUi();

  const showEmptyAside = forceEmpty || showEmpty;

  return (
    <HistoryAside
      selectionMode={selectionMode && tab === "bookmarks"}
      selectedCount={selectedIds.size}
      showEmptyAside={showEmptyAside}
      onSelectRemove={() => setSelectionMode(true)}
      onClearAll={() => setClearModalOpen(true)}
      onRemoveSelected={() => setRemoveModalOpen(true)}
      onClearSelection={clearSelection}
    />
  );
}