"use client";

import * as React from "react";

import { Modal } from "@/components/ui/modal";

type SpaceLeaveModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  spaceName: string;
  onConfirm: () => void;
  pending?: boolean;
};

export function SpaceLeaveModal({
  open,
  onOpenChange,
  spaceName,
  onConfirm,
  pending = false,
}: SpaceLeaveModalProps) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      showClose={false}
    >
      <h2 className="text-lg font-bold text-neutral-black">
        Are you sure you want to leave{" "}
        <span className="font-bold">{spaceName}</span>?
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-neutral-secondary">
        You&apos;ll lose access to the space and will no longer be able to
        participate, but your previous posts will still be visible.
      </p>
      <div className="mt-8 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="h-10 rounded-full border border-neutral-border px-5 text-sm font-semibold text-neutral-dark hover:bg-neutral-surface"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onConfirm}
          className="h-10 rounded-full bg-secondary-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-secondary-600 disabled:opacity-60"
        >
          {pending ? "Leaving…" : "Exit this space"}
        </button>
      </div>
    </Modal>
  );
}