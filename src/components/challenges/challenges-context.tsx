"use client";

import * as React from "react";

export type BadgeModalId = "bloom" | "fire" | "august-locked" | null;

type ChallengesUiContextValue = {
  completeModalOpen: boolean;
  setCompleteModalOpen: (v: boolean) => void;
  openCompleteModal: () => void;
  badgeModalId: BadgeModalId;
  setBadgeModalId: (id: BadgeModalId) => void;
  checkInOpen: boolean;
  setCheckInOpen: (v: boolean) => void;
};

const ChallengesUiContext = React.createContext<ChallengesUiContextValue | null>(
  null
);

export function ChallengesUiProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [completeModalOpen, setCompleteModalOpen] = React.useState(false);
  const [badgeModalId, setBadgeModalId] = React.useState<BadgeModalId>(null);
  const [checkInOpen, setCheckInOpen] = React.useState(false);

  const value = React.useMemo(
    () => ({
      completeModalOpen,
      setCompleteModalOpen,
      openCompleteModal: () => setCompleteModalOpen(true),
      badgeModalId,
      setBadgeModalId,
      checkInOpen,
      setCheckInOpen,
    }),
    [completeModalOpen, badgeModalId, checkInOpen]
  );

  return (
    <ChallengesUiContext.Provider value={value}>
      {children}
    </ChallengesUiContext.Provider>
  );
}

export function useChallengesUi() {
  const ctx = React.useContext(ChallengesUiContext);
  if (!ctx) {
    throw new Error("useChallengesUi must be used within ChallengesUiProvider");
  }
  return ctx;
}