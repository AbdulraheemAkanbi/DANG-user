"use client";

import * as React from "react";
import { Clock, FileText, Mic, Plus, Send, X } from "lucide-react";
import { toast } from "sonner";

import { useChatUi } from "@/components/chat/chat-context";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { QUICK_REPLIES } from "@/lib/chat-data";
import type { OutgoingAttachment } from "@/lib/chat/send-channel-attachment";
import { cn } from "@/lib/utils";

type PendingItem = {
  id: string;
  file: File;
  kind: "media" | "document" | "audio";
  previewUrl?: string;
};

type ChatComposerProps = {
  mode: "personal" | "group";
  linkError?: boolean;
  slowModeSeconds?: number;
  showQuickReplies?: boolean;
  onSend?: (text: string) => void | Promise<void>;
  onSendAttachments?: (
    items: OutgoingAttachment[],
    caption: string,
  ) => void | Promise<void>;
};

const ATTACH_MEDIA = "Photos & videos";
const ATTACH_AUDIO = "Audio";
const ATTACH_DOCUMENT = "Document";
const MAX_MEDIA_STAGED = 10;

export const ChatComposer = React.memo(function ChatComposer({
  mode,
  linkError,
  slowModeSeconds,
  showQuickReplies = true,
  onSend,
  onSendAttachments,
}: ChatComposerProps) {
  const { setRightPanel } = useChatUi();
  const [text, setText] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [pending, setPending] = React.useState<PendingItem[]>([]);
  const mediaInputRef = React.useRef<HTMLInputElement>(null);
  const audioInputRef = React.useRef<HTMLInputElement>(null);
  const documentInputRef = React.useRef<HTMLInputElement>(null);

  const attachOptions = [ATTACH_MEDIA, ATTACH_AUDIO, ATTACH_DOCUMENT];

  const revokePreview = React.useCallback((item: PendingItem) => {
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
  }, []);

  const clearPending = React.useCallback(() => {
    setPending((prev) => {
      for (const p of prev) revokePreview(p);
      return [];
    });
  }, [revokePreview]);

  const pendingRef = React.useRef(pending);
  pendingRef.current = pending;
  React.useEffect(() => {
    return () => {
      pendingRef.current.forEach(revokePreview);
    };
  }, [revokePreview]);

  const removePending = React.useCallback(
    (id: string) => {
      setPending((prev) => {
        const item = prev.find((p) => p.id === id);
        if (item) revokePreview(item);
        return prev.filter((p) => p.id !== id);
      });
    },
    [revokePreview],
  );

  const addFiles = React.useCallback(
    (files: FileList | null, kind: PendingItem["kind"]) => {
      if (!files?.length) return;
      const next: PendingItem[] = [];
      const limit = kind === "media" ? MAX_MEDIA_STAGED : 1;
      let count = kind === "media" ? pending.filter((p) => p.kind === "media").length : 0;

      for (const file of Array.from(files)) {
        if (kind === "document" || kind === "audio") {
          if (pending.length > 0 && !pending.every((p) => p.kind === kind)) {
            toast.error("Remove other attachments first.");
            break;
          }
          if (pending.some((p) => p.kind === kind)) {
            toast.error(
              kind === "audio"
                ? "Remove the current audio first."
                : "Remove the current document first.",
            );
            break;
          }
          next.push({
            id: `${Date.now()}-${file.name}`,
            file,
            kind,
          });
          break;
        }
        if (pending.some((p) => p.kind === "document" || p.kind === "audio")) {
          toast.error("Remove the document or audio first.");
          break;
        }
        if (count >= limit) {
          toast.error(`You can attach up to ${MAX_MEDIA_STAGED} photos or videos.`);
          break;
        }
        const isImage = file.type.startsWith("image/");
        next.push({
          id: `${Date.now()}-${file.name}-${Math.random()}`,
          file,
          kind,
          previewUrl: isImage ? URL.createObjectURL(file) : undefined,
        });
        count += 1;
      }

      if (next.length) {
        setPending((prev) => {
          if (kind === "document" || kind === "audio") {
            prev.forEach(revokePreview);
            return next;
          }
          return [...prev.filter((p) => p.kind === "media"), ...next];
        });
      }
    },
    [pending, revokePreview],
  );

  const submit = React.useCallback(async () => {
    if (sending || uploading) return;
    const caption = text.trim();
    const items: OutgoingAttachment[] = pending.map((p) => ({
      file: p.file,
      mode: p.kind,
    }));

    if (items.length > 0) {
      if (!onSendAttachments) return;
      setUploading(true);
      try {
        await onSendAttachments(items, caption);
        setText("");
        clearPending();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Could not send attachment",
        );
      } finally {
        setUploading(false);
      }
      return;
    }

    if (!caption || !onSend) return;
    setSending(true);
    try {
      await onSend(caption);
      setText("");
    } finally {
      setSending(false);
    }
  }, [
    clearPending,
    onSend,
    onSendAttachments,
    pending,
    sending,
    text,
    uploading,
  ]);

  const sendQuickReply = React.useCallback(
    async (quote: string) => {
      if (sending || uploading || !onSend) return;
      setSending(true);
      try {
        await onSend(quote);
      } finally {
        setSending(false);
      }
    },
    [onSend, sending, uploading],
  );

  const onPickAttach = React.useCallback((label: string) => {
    if (label === ATTACH_MEDIA) mediaInputRef.current?.click();
    if (label === ATTACH_AUDIO) audioInputRef.current?.click();
    if (label === ATTACH_DOCUMENT) documentInputRef.current?.click();
  }, []);

  const busy = sending || uploading;
  const canSend =
    !busy
    && ((text.trim().length > 0 && pending.length === 0 && onSend)
      || (pending.length > 0 && onSendAttachments));

  return (
    <footer className="border-t border-neutral-border bg-neutral-background px-4 pb-4 pt-2">
      <input
        ref={mediaInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm"
        className="hidden"
        onChange={(e) => {
          addFiles(e.target.files, "media");
          e.target.value = "";
        }}
      />
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/webm,audio/wav,audio/ogg,audio/aac,.mp3,.m4a,.wav,.webm,.ogg,.aac"
        className="hidden"
        onChange={(e) => {
          addFiles(e.target.files, "audio");
          e.target.value = "";
        }}
      />
      <input
        ref={documentInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain"
        className="hidden"
        onChange={(e) => {
          addFiles(e.target.files, "document");
          e.target.value = "";
        }}
      />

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

      {showQuickReplies ? (
        <div className="mb-2 flex flex-wrap gap-2">
          {QUICK_REPLIES.map((q) => (
            <button
              key={q}
              type="button"
              disabled={busy || !onSend}
              onClick={() => void sendQuickReply(q)}
              className="rounded-full border border-neutral-border bg-neutral-white px-3 py-1.5 text-xs font-medium text-neutral-dark hover:bg-neutral-surface disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      ) : null}

      {slowModeSeconds !== undefined && slowModeSeconds > 0 ? (
        <p className="mb-2 flex items-center gap-1.5 text-xs text-neutral-secondary">
          <Clock className="size-3.5" />
          Slow mode is on · you can send again in 0:
          {String(slowModeSeconds).padStart(2, "0")}
        </p>
      ) : null}

      {pending.length > 0 ? (
        <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
          {pending.map((item) => (
            <div
              key={item.id}
              className="relative shrink-0 overflow-hidden rounded-xl border border-neutral-border bg-neutral-white"
            >
              {item.kind === "document" ? (
                <div className="flex h-16 w-28 flex-col items-center justify-center gap-1 px-2 text-center">
                  <FileText className="size-5 text-neutral-secondary" />
                  <span className="line-clamp-2 text-[10px] text-neutral-dark">
                    {item.file.name}
                  </span>
                </div>
              ) : item.kind === "audio" ? (
                <div className="flex h-16 w-28 flex-col items-center justify-center gap-1 px-2 text-center">
                  <Mic className="size-5 text-primary-500" />
                  <span className="line-clamp-2 text-[10px] text-neutral-dark">
                    {item.file.name}
                  </span>
                </div>
              ) : item.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.previewUrl}
                  alt=""
                  className="size-16 object-cover"
                />
              ) : (
                <div className="flex size-16 items-center justify-center bg-neutral-surface text-[10px] font-semibold text-neutral-secondary">
                  Video
                </div>
              )}
              <button
                type="button"
                aria-label="Remove"
                onClick={() => removePending(item.id)}
                className="absolute right-0.5 top-0.5 inline-flex size-6 items-center justify-center rounded-full bg-neutral-black/70 text-white"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <div className="relative flex items-end gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={busy || !onSendAttachments}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white disabled:opacity-50"
              aria-label="Attach"
            >
              <Plus className="size-5" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="start"
            sideOffset={12}
            className="w-52 rounded-2xl border-neutral-border p-2 shadow-lg"
          >
            <ul>
              {attachOptions.map((label) => (
                <li key={label}>
                  <PopoverClose asChild>
                    <button
                      type="button"
                      disabled={!onSendAttachments}
                      onClick={() => onPickAttach(label)}
                      className="w-full rounded-xl px-3 py-2.5 text-left text-sm hover:bg-neutral-surface disabled:opacity-50"
                    >
                      {label}
                    </button>
                  </PopoverClose>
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
          placeholder={
            pending.length > 0 ? "Add a caption…" : "Write message here"
          }
          disabled={busy}
          className="min-h-11 flex-1 rounded-full border border-neutral-border bg-neutral-white px-4 py-2.5 text-sm outline-none focus:border-primary-400 disabled:opacity-60"
        />
        <button
          type="button"
          disabled={!canSend}
          onClick={() => void submit()}
          className={cn(
            "inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-500 text-white",
            !canSend && "opacity-80",
          )}
          aria-label="Send"
        >
          <Send className="size-5" />
        </button>
      </div>
      {uploading ? (
        <p className="mt-2 text-center text-xs text-neutral-secondary">
          Uploading…
        </p>
      ) : null}
    </footer>
  );
});