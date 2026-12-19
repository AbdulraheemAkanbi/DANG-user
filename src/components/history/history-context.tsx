"use client";

import * as React from "react";

type HistoryUiContextValue = {
  selectionMode: boolean;
  setSelectionMode: (v: boolean) => void;
  selectedIds: Set<string>;
  toggleSelected: (id: string) => void;
  selectAll: (ids: string[]) => void;
  clearSelection: () => void;
  showEmpty: boolean;
  setShowEmpty: (v: boolean) => void;
  removeModalOpen: boolean;
  setRemoveModalOpen: (v: boolean) => void;
  clearModalOpen: boolean;
  setClearModalOpen: (v: boolean) => void;
};

const HistoryUiContext = React.createContext<HistoryUiContextValue | null>(null);

export function HistoryUiProvider({ children }: { children: React.ReactNode }) {
  const [selectionMode, setSelectionMode] = React.useState(false);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [showEmpty, setShowEmpty] = React.useState(false);
  const [removeModalOpen, setRemoveModalOpen] = React.useState(false);
  const [clearModalOpen, setClearModalOpen] = React.useState(false);

  const toggleSelected = React.useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAll = React.useCallback((ids: string[]) => {
    setSelectedIds(new Set(ids));
  }, []);

  const clearSelection = React.useCallback(() => {
    setSelectedIds(new Set());
    setSelectionMode(false);
  }, []);

  const value = React.useMemo(
    () => ({
      selectionMode,
      setSelectionMode,
      selectedIds,
      toggleSelected,
      selectAll,
      clearSelection,
      showEmpty,
      setShowEmpty,
      removeModalOpen,
      setRemoveModalOpen,
      clearModalOpen,
      setClearModalOpen,
    }),
    [
      selectionMode,
      selectedIds,
      toggleSelected,
      selectAll,
      clearSelection,
      showEmpty,
      removeModalOpen,
      clearModalOpen,
    ]
  );

  return (
    <HistoryUiContext.Provider value={value}>{children}</HistoryUiContext.Provider>
  );
}

export function useHistoryUi() {
  const ctx = React.useContext(HistoryUiContext);
  if (!ctx) {
    throw new Error("useHistoryUi must be used within HistoryUiProvider");
  }
  return ctx;
}