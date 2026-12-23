"use client";

import * as React from "react";
import { AlertCircle, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";

type SpaceStatusConfirmVariant = "approve" | "reject" | "remove";

type SpaceStatusConfirmModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant: SpaceStatusConfirmVariant;
  pending?: boolean;
  onConfirm: (payload: { reason?: string; memberMessage?: string }) => void;
};

const COPY: Record<
  SpaceStatusConfirmVariant,
  {
    title: string;
    body: string;
    confirm: string;
    tone: "brand" | "danger";
    icon: "info" | "alert";
    requireReason: boolean;
    reasonLabel?: string;
    reasonPlaceholder?: string;
    showMemberMessage?: boolean;
  }
> = {
  approve: {
    title: "Approve this post?",
    body: "This post will be visible to everyone in the space once approved",
    confirm: "yes, approve",
    tone: "brand",
    icon: "info",
    requireReason: false,
  },
  reject: {
    title: "Reject this post?",
    body: "The post will be removed from the space and wont be visible to others",
    confirm: "yes, reject",
    tone: "danger",
    icon: "alert",
    requireReason: true,
    reasonLabel: "Reason for the author",
    reasonPlaceholder:
      "Explain why this post wasn't approved (at least 3 characters).",
  },
  remove: {
    title: "Remove this post?",
    body: "The author will be notified. This cannot be undone from the feed.",
    confirm: "yes, remove",
    tone: "danger",
    icon: "alert",
    requireReason: true,
    reasonLabel: "Reason",
    reasonPlaceholder: "e.g. SPAM or select from report reasons",
    showMemberMessage: true,
  },
};

export function SpaceStatusConfirmModal({
  open,
  onOpenChange,
  variant,
  pending = false,
  onConfirm,
}: SpaceStatusConfirmModalProps) {
  const copy = COPY[variant];
  const [reason, setReason] = React.useState("");
  const [memberMessage, setMemberMessage] = React.useState("");

  React.useEffect(() => {
    if (!open) {
      setReason("");
      setMemberMessage("");
    }
  }, [open]);

  const canSubmit =
    !pending && (!copy.requireReason || reason.trim().length >= 3);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      showClose={false}
      size="sm"
      className="max-w-md"
    >
      <div className="flex gap-3">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            copy.icon === "info"
              ? "bg-primary-50 text-primary-600"
              : "bg-secondary-50 text-secondary-500",
          )}
        >
          {copy.icon === "info" ? (
            <Info className="size-5" />
          ) : (
            <AlertCircle className="size-5" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-neutral-black">{copy.title}</h2>
          <p className="mt-1 text-sm text-neutral-secondary">{copy.body}</p>
        </div>
      </div>

      {copy.requireReason ? (
        <div className="mt-4 space-y-3">
          <label className="block text-xs font-semibold text-neutral-dark">
            {copy.reasonLabel}
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="mt-1.5 w-full resize-none rounded-xl border border-neutral-border px-3 py-2 text-sm outline-none focus:border-primary-400"
              placeholder={copy.reasonPlaceholder}
            />
          </label>
          {copy.showMemberMessage ? (
            <label className="block text-xs font-semibold text-neutral-dark">
              Message to author (optional)
              <textarea
                value={memberMessage}
                onChange={(e) => setMemberMessage(e.target.value)}
                rows={2}
                className="mt-1.5 w-full resize-none rounded-xl border border-neutral-border px-3 py-2 text-sm outline-none focus:border-primary-400"
                placeholder="Custom note they'll read in the app"
              />
            </label>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6 flex gap-3">
        <Button
          type="button"
          variant="outline"
          className="h-11 flex-1 rounded-full"
          disabled={pending}
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant={copy.tone === "danger" ? "default" : "brand"}
          className={cn(
            "h-11 flex-1 rounded-full capitalize",
            copy.tone === "danger" && "bg-secondary-500 hover:bg-secondary-600",
          )}
          disabled={!canSubmit}
          onClick={() =>
            onConfirm({
              reason: reason.trim() || undefined,
              memberMessage: memberMessage.trim() || undefined,
            })
          }
        >
          {pending ? "Please wait…" : copy.confirm}
        </Button>
      </div>
    </Modal>
  );
}