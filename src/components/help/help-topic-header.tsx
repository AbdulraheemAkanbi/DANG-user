import * as React from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { HelpBreadcrumbs } from "@/components/help/help-breadcrumbs";
import type { HelpTopic } from "@/lib/help-data";
import { cn } from "@/lib/utils";

export const HelpTopicHeader = React.memo(function HelpTopicHeader({
  topic,
  backHref = "/help",
}: {
  topic: HelpTopic;
  backHref?: string;
}) {
  const Icon = topic.icon;
  return (
    <div className="pt-2">
      <HelpBreadcrumbs
        items={[
          { label: "Help & Support", href: "/help" },
          { label: topic.title },
        ]}
        className="mb-4"
      />
      <div className="flex items-start gap-3">
        <Link
          href={backHref}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white hover:bg-neutral-surface"
          aria-label="Back"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <span
          className={cn(
            "inline-flex size-12 shrink-0 items-center justify-center rounded-2xl",
            topic.iconBg
          )}
        >
          <Icon className={cn("size-6", topic.iconColor)} />
        </span>
        <div className="min-w-0 pt-0.5">
          <h1 className="text-2xl font-bold text-neutral-black sm:text-[28px]">
            {topic.title}
          </h1>
          <p className="mt-1 text-sm text-neutral-secondary">{topic.description}</p>
        </div>
      </div>
    </div>
  );
});