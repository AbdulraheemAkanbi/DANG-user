"use client";

import * as React from "react";

import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";

type PostReportModalProps = {
  open: boolean;
  success: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: { reason: string; comment?: string }) => void;
  pending?: boolean;
  reportReasons?: string[];
};

export function PostReportModal({
  open,
  success,
  onOpenChange,
  onSubmit,
  pending = false,
  reportReasons = [],
}: PostReportModalProps) {
  const [reason, setReason] = React.useState("");
  const [comment, setComment] = React.useState("");

  React.useEffect(() => {
    if (!open) {
      setReason("");
      setComment("");
      return;
    }
    if (!success && reportReasons.length > 0) {
      setReason(reportReasons[0]);
    }
  }, [open, reportReasons, success]);

  if (success) {
    return (
      <Modal
        open={open}
        onOpenChange={onOpenChange}
        size="sm"
        className="text-center"
        showClose={false}
      >
        <div className="flex flex-col items-center px-2 pb-2 pt-4">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary-50 text-2xl">
            ✓
          </span>
          <h2 className="mt-4 text-lg font-bold text-neutral-black">
            Report submitted
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-secondary">
            Thanks for helping keep the community safe. Our team will review
            this post.
          </p>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="mt-6 h-11 w-full rounded-full bg-primary-500 text-sm font-bold text-white transition-colors hover:bg-primary-600"
          >
            Done
          </button>
        </div>
      </Modal>
    );
  }

  const canSubmit = reason.trim().length >= 3 && !pending;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title="Report post"
      description="Help us understand what's wrong. Reports are confidential."
    >
      {reportReasons.length === 0 ? (
        <p className="text-sm text-neutral-secondary">Loading reasons…</p>
      ) : (
        <ul className="space-y-2">
          {reportReasons.map((r) => (
            <li key={r}>
              <button
                type="button"
                onClick={() => setReason(r)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm",
                  reason === r
                    ? "border-primary-300 bg-primary-50"
                    : "border-neutral-border",
                )}
              >
                <span
                  className={cn(
                    "size-4 shrink-0 rounded-full border-2",
                    reason === r
                      ? "border-primary-500 bg-primary-500"
                      : "border-neutral-border",
                  )}
                />
                {r}
              </button>
            </li>
          ))}
        </ul>
      )}
      <label className="mt-4 block text-sm font-semibold text-neutral-black">
        Additional details (optional)
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="Anything else moderators should know."
          className="mt-2 w-full rounded-xl border border-neutral-border px-4 py-3 text-sm font-normal text-neutral-dark placeholder:text-neutral-placeholder"
        />
      </label>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="h-11 flex-1 rounded-full border border-neutral-border text-sm font-bold text-neutral-dark hover:bg-neutral-surface"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => onSubmit({ reason: reason.trim(), comment })}
          className="h-11 flex-1 rounded-full bg-secondary-500 text-sm font-bold text-white transition-colors hover:bg-secondary-600 disabled:opacity-50"
        >
          {pending ? "…" : "Submit report"}
        </button>
      </div>
    </Modal>
  );
}