"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";

import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatMessageItem } from "@/components/chat/chat-message-item";
import { ChatPinBanner } from "@/components/chat/chat-pin-banner";
import { ChatGroupHeader } from "@/components/chat/chat-thread-header";
import { useChatUi } from "@/components/chat/chat-context";
import type { ChatMessage, GroupThread } from "@/lib/chat-data";

type GroupThreadViewProps = {
  thread: GroupThread;
  messages: ChatMessage[];
};

export function GroupThreadView({ thread, messages }: GroupThreadViewProps) {
  const searchParams = useSearchParams();
  const { setWelcomeOpen, setWarningOpen } = useChatUi();
  const demo = searchParams.get("demo");

  React.useEffect(() => {
    if (demo === "welcome") setWelcomeOpen(true);
    if (demo === "warning") setWarningOpen(true);
  }, [demo, setWelcomeOpen, setWarningOpen]);

  const linkError = demo === "link-error";
  const slowMode = demo === "slow" ? 24 : undefined;

  return (
    <>
      <ChatGroupHeader thread={thread} />
      <ChatPinBanner />
      <ul className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {messages.map((m) => (
          <li key={m.id}>
            <ChatMessageItem message={m} layout="group" />
          </li>
        ))}
      </ul>
      <ChatComposer
        mode="group"
        linkError={linkError}
        slowModeSeconds={slowMode}
      />
    </>
  );
}