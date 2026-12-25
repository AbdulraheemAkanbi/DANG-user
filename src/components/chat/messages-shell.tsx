"use client";

import * as React from "react";

import { ChatConfirmModalHost } from "@/components/chat/chat-info-confirm-host";
import { ChatModals } from "@/components/chat/chat-modals";
import { ChatUiProvider } from "@/components/chat/chat-context";
import { MessagesListPanelConnected } from "@/components/chat/messages-list-panel-connected";
import {
  chatInboxListVisible,
  chatInboxListWidth,
  chatInboxThreadVisible,
} from "@/lib/layout-breakpoints";
import type { MessagesTab } from "@/lib/chat-data";
import { cn } from "@/lib/utils";

type MessagesShellProps = {
  tab: MessagesTab;
  activeKey?: string;
  children: React.ReactNode;
  rightSlot?: React.ReactNode;
};

export function MessagesShell({
  tab,
  activeKey,
  children,
  rightSlot,
}: MessagesShellProps) {
  return (
    <ChatUiProvider>
      <div
        className={cn(
          "flex h-[calc(100dvh-4rem)] min-h-0 overflow-hidden rounded-none border-0 bg-neutral-white sm:min-h-[560px] sm:rounded-[20px] sm:border sm:border-neutral-border lg:h-[calc(100dvh-6.5rem)]",
        )}
      >
        <MessagesListPanelConnected
          tab={tab}
          activeKey={activeKey}
          className={cn(chatInboxListVisible(Boolean(activeKey)), chatInboxListWidth)}
        />
        <div
          className={cn(
            "bg-neutral-background",
            chatInboxThreadVisible(Boolean(activeKey)),
          )}
        >
          {children}
        </div>
      </div>
      {rightSlot}
      <ChatModals />
      <ChatConfirmModalHost />
    </ChatUiProvider>
  );
}