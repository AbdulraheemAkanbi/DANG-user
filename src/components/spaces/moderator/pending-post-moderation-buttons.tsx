"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type PendingPostModerationButtonsProps = {
  onReject: () => void;
  onApprove: () => void;
  disabled?: boolean;
  className?: string;
};

/** Figma pending-queue card actions — soft Reject (pink) + Approve (green). */
export const PendingPostModerationButtons = React.memo(
  function PendingPostModerationButtons({
    onReject,
    onApprove,
    disabled = false,
    className,
  }: PendingPostModerationButtonsProps) {
    return (
      <div
        className={cn("flex shrink-0 items-center gap-2", className)}
        data-no-card-nav
      >
        <button
          type="button"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            onReject();
          }}
          className="h-9 rounded-full bg-[#FEF4F4] px-4 text-xs font-semibold text-[#F8525D] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Reject
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            onApprove();
          }}
          className="h-9 rounded-full bg-[#E9FAF5] px-4 text-xs font-semibold text-[#16B688] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Approve
        </button>
      </div>
    );
  },
);