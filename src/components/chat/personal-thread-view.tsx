"use client";

import * as React from "react";

import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatMessageItem } from "@/components/chat/chat-message-item";
import { ChatPersonalHeader } from "@/components/chat/chat-thread-header";
import type { ChatMessage, PersonalThread } from "@/lib/chat-data";
import { personalDmTightWithPrevious } from "@/lib/chat/personal-dm-stack";
import { cn } from "@/lib/utils";

type PersonalThreadViewProps = {
  thread: PersonalThread;
  messages: ChatMessage[];
};

export const PersonalThreadView = React.memo(function PersonalThreadView({
  thread,
  messages,
}: PersonalThreadViewProps) {
  return (
    <>
      <ChatPersonalHeader thread={thread} infoHref={`/chat/${thread.id}/info`} />
      <ul className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
        {messages.map((m, i) => (
          <li
            key={m.id}
            className={cn(
              i > 0
                && (personalDmTightWithPrevious(messages[i - 1], m)
                  ? "mt-1.5"
                  : "mt-4"),
            )}
          >
            <ChatMessageItem message={m} layout="personal" />
          </li>
        ))}
        <li>
          <div className="inline-flex rounded-2xl bg-neutral-white px-3 py-2 text-neutral-placeholder shadow-sm">
            ···
          </div>
        </li>
      </ul>
      <ChatComposer mode="personal" />
    </>
  );
});