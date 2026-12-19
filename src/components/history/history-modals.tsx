"use client";

import * as React from "react";
import { Bookmark } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { HISTORY_COUNTS } from "@/lib/history-data";

type HistoryModalsProps = {
  removeOpen: boolean;
  removeCount: number;
  onRemoveOpenChange: (open: boolean) => void;
  onConfirmRemove: () => void;
  clearOpen: boolean;
  onClearOpenChange: (open: boolean) => void;
  onConfirmClear: () => void;
};

export function HistoryModals({
  removeOpen,
  removeCount,
  onRemoveOpenChange,
  onConfirmRemove,
  clearOpen,
  onClearOpenChange,
  onConfirmClear,
}: HistoryModalsProps) {
  return (
    <>
      <Modal
        open={removeOpen}
        onOpenChange={onRemoveOpenChange}
        size="sm"
        showClose={false}
        className="text-center"
      >
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary-50">
          <Bookmark className="size-7 text-secondary-500" strokeWidth={1.5} />
        </div>
        <h2 className="mt-4 text-lg font-bold text-neutral-black">
          Remove {removeCount} bookmark{removeCount === 1 ? "" : "s"}?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-secondary">
          They leave this list. The posts stay where they are, nothing is
          unliked, and the authors are not told.
        </p>
        <ModalActions
          primaryLabel={`Remove ${removeCount}`}
          secondaryLabel="Keep them"
          onPrimary={() => {
            onConfirmRemove();
            onRemoveOpenChange(false);
          }}
          onSecondary={() => onRemoveOpenChange(false)}
          primaryDanger
        />
      </Modal>

      <Modal
        open={clearOpen}
        onOpenChange={onClearOpenChange}
        size="sm"
        showClose={false}
        className="text-center"
      >
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary-50">
          <Bookmark className="size-7 text-secondary-500" strokeWidth={1.5} />
        </div>
        <h2 className="mt-4 text-lg font-bold text-neutral-black">
          Clear all {HISTORY_COUNTS.bookmarks} bookmarks?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-secondary">
          Every bookmark goes, including ones you saved months ago. This cannot
          be undone and the posts themselves are not affected.
        </p>
        <ModalActions
          primaryLabel="Clear all bookmarks"
          secondaryLabel="Keep them"
          onPrimary={() => {
            onConfirmClear();
            onClearOpenChange(false);
          }}
          onSecondary={() => onClearOpenChange(false)}
          primaryDanger
        />
      </Modal>
    </>
  );
}

function ModalActions({
  primaryLabel,
  secondaryLabel,
  onPrimary,
  onSecondary,
  primaryDanger,
}: {
  primaryLabel: string;
  secondaryLabel: string;
  onPrimary: () => void;
  onSecondary: () => void;
  primaryDanger?: boolean;
}) {
  return (
    <div className="mt-6 flex flex-col gap-2">
      <Button
        type="button"
        className={
          primaryDanger
            ? "h-11 w-full rounded-full bg-secondary-500 font-bold text-white hover:bg-secondary-600"
            : "h-11 w-full rounded-full font-bold"
        }
        onClick={onPrimary}
      >
        {primaryLabel}
      </Button>
      <Button
        type="button"
        variant="outline"
        className="h-11 w-full rounded-full border-neutral-border font-bold"
        onClick={onSecondary}
      >
        {secondaryLabel}
      </Button>
    </div>
  );
}