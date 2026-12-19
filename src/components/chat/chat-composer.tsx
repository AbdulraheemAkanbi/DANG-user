"use client";

import * as React from "react";
import { Clock, Plus, Send, X } from "lucide-react";

import { useChatUi } from "@/components/chat/chat-context";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { QUICK_REPLIES } from "@/lib/chat-data";
import { cn } from "@/lib/utils";

type ChatComposerProps = {
  mode: "personal" | "group";
  linkError?: boolean;
  slowModeSeconds?: number;
  onSend?: (text: string) => void | Promise<void>;
};

export const ChatComposer = React.memo(function ChatComposer({
  mode,
  linkError,
  slowModeSeconds,
  onSend,
}: ChatComposerProps) {
  const { setRightPanel } = useChatUi();
  const isGroup = mode === "group";
  const [text, setText] = React.useState("");
  const [sending, setSending] = React.useState(false);

  const submit = React.useCallback(async () => {
    const value = text.trim();
    if (!value || sending || !onSend) return;
    setSending(true);
    try {
      await onSend(value);
      setText("");
    } finally {
      setSending(false);
    }
  }, [onSend, sending, text]);

  const attachOptions = isGroup
    ? ["Photos & videos", "Camera", "Document"]
    : ["Photos & videos", "Camera", "Document", "Location", "Contact"];

  return (
    <footer className="border-t border-neutral-border bg-neutral-background px-4 pb-4 pt-2">
      {linkError ? (
        <div className="mb-2 flex items-start justify-between gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-900">
          <p>
            Message not sent — links aren&apos;t allowed in Inner Circle.{" "}
            <button
              type="button"
              className="font-bold underline"
              onClick={() => setRightPanel("circle-rules")}
            >
              View rules
            </button>
          </p>
          <button type="button" aria-label="Dismiss">
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      <div className="mb-2 flex flex-wrap gap-2">
        {QUICK_REPLIES.map((q) => (
          <button
            key={q}
            type="button"
            className="rounded-full border border-neutral-border bg-neutral-white px-3 py-1.5 text-xs font-medium text-neutral-dark hover:bg-neutral-surface"
          >
            {q}
          </button>
        ))}
      </div>

      {slowModeSeconds !== undefined && slowModeSeconds > 0 ? (
        <p className="mb-2 flex items-center gap-1.5 text-xs text-neutral-secondary">
          <Clock className="size-3.5" />
          Slow mode is on · you can send again in 0:
          {String(slowModeSeconds).padStart(2, "0")}
        </p>
      ) : null}

      <div className="relative flex items-end gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white"
              aria-label="Attach"
            >
              <Plus className="size-5" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="start"
            sideOffset={12}
            className="w-48 rounded-2xl border-neutral-border p-2 shadow-lg"
          >
            <ul>
              {attachOptions.map((label) => (
                <li key={label}>
                  <button
                    type="button"
                    className="w-full rounded-xl px-3 py-2.5 text-left text-sm hover:bg-neutral-surface"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void submit();
            }
          }}
          placeholder="Write message here"
          className="min-h-11 flex-1 rounded-full border border-neutral-border bg-neutral-white px-4 py-2.5 text-sm outline-none focus:border-primary-400"
        />
        <button
          type="button"
          disabled={!text.trim() || sending || !onSend}
          onClick={() => void submit()}
          className={cn(
            "inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-500 text-white",
            (!text.trim() || sending || !onSend) && "opacity-80"
          )}
          aria-label="Send"
        >
          <Send className="size-5" />
        </button>
      </div>
    </footer>
  );
});