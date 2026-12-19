"use client";

import * as React from "react";

type LifestyleUiContextValue = {
  perkModalOpen: boolean;
  setPerkModalOpen: (v: boolean) => void;
  openPerkModal: () => void;
};

const LifestyleUiContext = React.createContext<LifestyleUiContextValue | null>(
  null
);

export function LifestyleUiProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [perkModalOpen, setPerkModalOpen] = React.useState(false);

  const value = React.useMemo(
    () => ({
      perkModalOpen,
      setPerkModalOpen,
      openPerkModal: () => setPerkModalOpen(true),
    }),
    [perkModalOpen]
  );

  return (
    <LifestyleUiContext.Provider value={value}>
      {children}
    </LifestyleUiContext.Provider>
  );
}

export function useLifestyleUi() {
  const ctx = React.useContext(LifestyleUiContext);
  if (!ctx) {
    throw new Error("useLifestyleUi must be used within LifestyleUiProvider");
  }
  return ctx;
}