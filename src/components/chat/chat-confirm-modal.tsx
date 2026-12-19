"use client";

import * as React from "react";

import type { ChatConfirmKind } from "@/components/chat/chat-context";
import { Modal } from "@/components/ui/modal";

const COPY: Record<
  ChatConfirmKind,
  { title: string; description: string; confirm: string; confirmClass: string }
> = {
  "delete-chat": {
    title: "Delete this chat?",
    description:
      "This chat will be removed from your inbox. The other person can still see the conversation on their side.",
    confirm: "Delete chat",
    confirmClass: "bg-rose-600 hover:bg-rose-700",
  },
  "leave-circle": {
    title: "Leave this circle?",
    description:
      "You will stop receiving messages and won’t see this group in your list until you join again.",
    confirm: "Leave circle",
    confirmClass: "bg-rose-600 hover:bg-rose-700",
  },
};

type ChatConfirmModalProps = {
  open: boolean;
  kind: ChatConfirmKind;
  groupName?: string;
  pending?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function ChatConfirmModal({
  open,
  kind,
  groupName,
  pending,
  onOpenChange,
  onConfirm,
}: ChatConfirmModalProps) {
  const copy = COPY[kind];
  const title =
    kind === "leave-circle" && groupName?.trim()
      ? `Leave ${groupName}?`
      : copy.title;

  return (
    <Modal open={open} onOpenChange={onOpenChange} size="md" showClose={false}>
      <h2 className="text-lg font-bold text-neutral-black">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-neutral-secondary">
        {copy.description}
      </p>
      <div className="mt-8 flex justify-end gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => onOpenChange(false)}
          className="h-10 rounded-full border border-neutral-border px-5 text-sm font-semibold text-neutral-dark hover:bg-neutral-surface disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onConfirm}
          className={`h-10 rounded-full px-5 text-sm font-semibold text-white transition-colors disabled:opacity-60 ${copy.confirmClass}`}
        >
          {pending ? "Please wait…" : copy.confirm}
        </button>
      </div>
    </Modal>
  );
}