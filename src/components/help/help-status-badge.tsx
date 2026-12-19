import * as React from "react";

import type { SupportRequestStatus } from "@/lib/help-data";
import { STATUS_LABELS } from "@/lib/help-data";
import { cn } from "@/lib/utils";

const STYLES: Record<SupportRequestStatus, string> = {
  resolved: "bg-emerald-50 text-emerald-700",
  in_progress: "bg-orange-50 text-orange-700",
  not_resolved: "bg-rose-50 text-rose-700",
  requires_action: "bg-sky-50 text-sky-700",
};

const DOT: Record<SupportRequestStatus, string> = {
  resolved: "bg-emerald-500",
  in_progress: "bg-orange-500",
  not_resolved: "bg-rose-500",
  requires_action: "bg-sky-500",
};

export const HelpStatusBadge = React.memo(function HelpStatusBadge({
  status,
  className,
}: {
  status: SupportRequestStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        STYLES[status],
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", DOT[status])} />
      {STATUS_LABELS[status]}
    </span>
  );
});