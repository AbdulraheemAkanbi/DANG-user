import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { HelpStatusBadge } from "@/components/help/help-status-badge";
import type { SupportRequest } from "@/lib/help-data";
import { getHelpTopic } from "@/lib/help-data";
import { cn } from "@/lib/utils";

export const HelpRequestRow = React.memo(function HelpRequestRow({
  request,
}: {
  request: SupportRequest;
}) {
  const topic = getHelpTopic(request.categorySlug);
  const Icon = topic?.icon;

  return (
    <Link
      href={`/help/requests/${request.id}`}
      className="flex items-center gap-4 rounded-2xl border border-neutral-border bg-neutral-white px-4 py-4 transition-colors hover:bg-neutral-surface/30"
    >
      <span
        className={cn(
          "inline-flex size-11 shrink-0 items-center justify-center rounded-xl",
          topic?.iconBg ?? "bg-neutral-surface"
        )}
      >
        {Icon ? (
          <Icon className={cn("size-5", topic.iconColor)} />
        ) : (
          <span className="text-xs font-bold text-neutral-secondary">?</span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-neutral-placeholder">
          {request.ticketId}
        </span>
        <span className="block font-semibold text-neutral-black">
          {request.subject}
        </span>
        <span className="mt-0.5 block text-xs text-neutral-secondary">
          {request.relativeTime} · {request.category}
        </span>
      </span>
      <HelpStatusBadge status={request.status} className="hidden sm:inline-flex" />
      <ChevronRight className="size-5 shrink-0 text-neutral-placeholder" />
    </Link>
  );
});