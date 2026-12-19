"use client";

import * as React from "react";

export type ChatRightPanel = "closed" | "group-info" | "circle-rules";

type ChatUiContextValue = {
  rightPanel: ChatRightPanel;
  setRightPanel: (p: ChatRightPanel) => void;
  welcomeOpen: boolean;
  setWelcomeOpen: (v: boolean) => void;
  warningOpen: boolean;
  setWarningOpen: (v: boolean) => void;
};

const ChatUiContext = React.createContext<ChatUiContextValue | null>(null);

export function ChatUiProvider({ children }: { children: React.ReactNode }) {
  const [rightPanel, setRightPanel] = React.useState<ChatRightPanel>("closed");
  const [welcomeOpen, setWelcomeOpen] = React.useState(false);
  const [warningOpen, setWarningOpen] = React.useState(false);
  const value = React.useMemo(
    () => ({
      rightPanel,
      setRightPanel,
      welcomeOpen,
      setWelcomeOpen,
      warningOpen,
      setWarningOpen,
    }),
    [rightPanel, welcomeOpen, warningOpen]
  );

  return (
    <ChatUiContext.Provider value={value}>{children}</ChatUiContext.Provider>
  );
}

export function useChatUi() {
  const ctx = React.useContext(ChatUiContext);
  if (!ctx) throw new Error("useChatUi within ChatUiProvider");
  return ctx;
}