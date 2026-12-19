"use client";

import * as React from "react";

import { ChatConfirmModalHost } from "@/components/chat/chat-info-confirm-host";
import { ChatModals } from "@/components/chat/chat-modals";
import { ChatUiProvider } from "@/components/chat/chat-context";
import { MessagesListPanelConnected } from "@/components/chat/messages-list-panel-connected";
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
          className={cn(
            activeKey ? "hidden md:flex" : "flex",
            "max-md:max-w-none max-md:w-full",
          )}
        />
        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col bg-neutral-background",
            activeKey ? "flex" : "hidden md:flex",
          )}
        >
          {children}
        </div>
        {rightSlot ? (
          <div className="hidden shrink-0 xl:block">{rightSlot}</div>
        ) : null}
      </div>
      <ChatModals />
      <ChatConfirmModalHost />
    </ChatUiProvider>
  );
}