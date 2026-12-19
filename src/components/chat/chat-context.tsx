"use client";

import * as React from "react";

import type { GroupThread } from "@/lib/chat-data";

export type ChatRightPanel = "closed" | "group-info" | "circle-rules";

export type ChatConfirmKind = "delete-chat" | "leave-circle";

type ChatUiContextValue = {
  rightPanel: ChatRightPanel;
  setRightPanel: (p: ChatRightPanel) => void;
  activeGroupThread: GroupThread | null;
  setActiveGroupThread: (g: GroupThread | null) => void;
  welcomeOpen: boolean;
  setWelcomeOpen: (v: boolean) => void;
  warningOpen: boolean;
  setWarningOpen: (v: boolean) => void;
  confirmOpen: boolean;
  confirmKind: ChatConfirmKind;
  confirmGroupName?: string;
  confirmPending: boolean;
  askChatConfirm: (
    kind: ChatConfirmKind,
    onConfirm: () => void | Promise<void>,
    options?: { groupName?: string },
  ) => void;
  closeChatConfirm: () => void;
  runChatConfirm: () => Promise<void>;
};

const ChatUiContext = React.createContext<ChatUiContextValue | null>(null);

export function ChatUiProvider({ children }: { children: React.ReactNode }) {
  const [rightPanel, setRightPanel] = React.useState<ChatRightPanel>("closed");
  const [activeGroupThread, setActiveGroupThread] =
    React.useState<GroupThread | null>(null);
  const [welcomeOpen, setWelcomeOpen] = React.useState(false);
  const [warningOpen, setWarningOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [confirmKind, setConfirmKind] =
    React.useState<ChatConfirmKind>("delete-chat");
  const [confirmGroupName, setConfirmGroupName] = React.useState<string>();
  const [confirmPending, setConfirmPending] = React.useState(false);
  const confirmActionRef = React.useRef<(() => void | Promise<void>) | null>(
    null,
  );

  const closeChatConfirm = React.useCallback(() => {
    if (confirmPending) return;
    setConfirmOpen(false);
    confirmActionRef.current = null;
    setConfirmGroupName(undefined);
  }, [confirmPending]);

  const askChatConfirm = React.useCallback(
    (
      kind: ChatConfirmKind,
      onConfirm: () => void | Promise<void>,
      options?: { groupName?: string },
    ) => {
      confirmActionRef.current = onConfirm;
      setConfirmKind(kind);
      setConfirmGroupName(options?.groupName);
      setConfirmOpen(true);
    },
    [],
  );

  const runChatConfirm = React.useCallback(async () => {
    const action = confirmActionRef.current;
    if (!action) return;
    setConfirmPending(true);
    try {
      await action();
      setConfirmOpen(false);
      confirmActionRef.current = null;
      setConfirmGroupName(undefined);
    } catch {
      /* caller toasts; keep modal open */
    } finally {
      setConfirmPending(false);
    }
  }, []);

  const value = React.useMemo(
    () => ({
      rightPanel,
      setRightPanel,
      activeGroupThread,
      setActiveGroupThread,
      welcomeOpen,
      setWelcomeOpen,
      warningOpen,
      setWarningOpen,
      confirmOpen,
      confirmKind,
      confirmGroupName,
      confirmPending,
      askChatConfirm,
      closeChatConfirm,
      runChatConfirm,
    }),
    [
      activeGroupThread,
      askChatConfirm,
      closeChatConfirm,
      confirmGroupName,
      confirmKind,
      confirmOpen,
      confirmPending,
      rightPanel,
      runChatConfirm,
      welcomeOpen,
      warningOpen,
    ],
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