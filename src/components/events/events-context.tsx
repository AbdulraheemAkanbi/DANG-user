"use client";

import * as React from "react";

import type { DangEvent } from "@/lib/events-data";

export type EventCancelTarget = {
  ticketId: string;
  event: DangEvent;
};

type EventsUiContextValue = {
  cancelModalOpen: boolean;
  setCancelModalOpen: (v: boolean) => void;
  cancelledModalOpen: boolean;
  setCancelledModalOpen: (v: boolean) => void;
  cancelTarget: EventCancelTarget | null;
  setCancelTarget: (target: EventCancelTarget | null) => void;
};

const EventsUiContext = React.createContext<EventsUiContextValue | null>(null);

export function EventsUiProvider({ children }: { children: React.ReactNode }) {
  const [cancelModalOpen, setCancelModalOpen] = React.useState(false);
  const [cancelledModalOpen, setCancelledModalOpen] = React.useState(false);
  const [cancelTarget, setCancelTarget] = React.useState<EventCancelTarget | null>(
    null,
  );

  const value = React.useMemo(
    () => ({
      cancelModalOpen,
      setCancelModalOpen,
      cancelledModalOpen,
      setCancelledModalOpen,
      cancelTarget,
      setCancelTarget,
    }),
    [cancelModalOpen, cancelledModalOpen, cancelTarget],
  );

  return (
    <EventsUiContext.Provider value={value}>{children}</EventsUiContext.Provider>
  );
}

export function useEventsUi() {
  const ctx = React.useContext(EventsUiContext);
  if (!ctx) throw new Error("useEventsUi within EventsUiProvider");
  return ctx;
}