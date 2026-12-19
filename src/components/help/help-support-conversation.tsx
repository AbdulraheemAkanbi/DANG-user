"use client";

import * as React from "react";
import { Headphones, Paperclip, Send } from "lucide-react";

import type { SupportMessage } from "@/lib/help-data";
import { cn } from "@/lib/utils";

type HelpSupportConversationProps = {
  messages: SupportMessage[];
  resolved?: boolean;
};

export const HelpSupportConversation = React.memo(
  function HelpSupportConversation({
    messages,
    resolved,
  }: HelpSupportConversationProps) {
    const [text, setText] = React.useState("");
    let lastDate = "";

    return (
      <div className="flex h-full min-h-[420px] flex-col rounded-[20px] border border-neutral-border bg-neutral-white">
        <div className="flex items-center gap-3 border-b border-neutral-border px-4 py-3">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary-100 text-primary-600">
            <Headphones className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold">Support Team</span>
            <span className="text-xs text-emerald-600">Online</span>
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4">
          {messages.map((m) => {
            const showDate = m.dateLabel && m.dateLabel !== lastDate;
            if (m.dateLabel) lastDate = m.dateLabel;
            return (
              <React.Fragment key={m.id}>
                {showDate ? (
                  <div className="text-center text-xs text-neutral-placeholder">
                    {m.dateLabel}
                  </div>
                ) : null}
                <div
                  className={cn(
                    "flex max-w-[85%] flex-col",
                    m.from === "user" ? "ml-auto items-end" : "items-start"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-2.5 text-sm",
                      m.from === "user"
                        ? "bg-primary-500 text-white"
                        : "border border-neutral-border bg-neutral-surface text-neutral-dark"
                    )}
                  >
                    {m.text}
                  </div>
                  <span className="mt-1 text-[10px] text-neutral-placeholder">
                    {m.time}
                  </span>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {resolved ? (
          <div className="flex items-center justify-between gap-2 border-t border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
            Marked as resolved by Support Team
            <button type="button" className="font-semibold text-primary-600">
              Reopen
            </button>
          </div>
        ) : null}

        <div className="flex items-end gap-2 border-t border-neutral-border px-3 py-3">
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full hover:bg-neutral-surface"
            aria-label="Attach"
          >
            <Paperclip className="size-5" />
          </button>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
            className="min-h-10 flex-1 rounded-full border border-neutral-border px-4 text-sm outline-none focus:border-primary-400"
          />
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full bg-primary-500 text-white"
            aria-label="Send"
          >
            <Send className="size-4" />
          </button>
        </div>
      </div>
    );
  }
);