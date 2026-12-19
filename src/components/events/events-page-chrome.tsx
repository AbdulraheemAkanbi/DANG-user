"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import type { EventsHubTab } from "@/lib/events-data";
import { cn } from "@/lib/utils";

function hubHref(tab: EventsHubTab, params: URLSearchParams) {
  const next = new URLSearchParams(params.toString());
  if (tab === "discover") {
    next.delete("tab");
    next.delete("filter");
  } else {
    next.set("tab", "my");
    if (!next.get("filter")) next.set("filter", "upcoming");
  }
  const q = next.toString();
  return q ? `/events?${q}` : "/events";
}

export const EventsPageChrome = React.memo(function EventsPageChrome({
  subtitle = "Discover gatherings, workshops and hangouts built for women in community.",
}: {
  subtitle?: string;
}) {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "my" ? "my" : "discover";

  return (
    <header className="pt-2 sm:pt-4">
      <h1 className="text-2xl font-bold text-neutral-black sm:text-3xl">Events</h1>
      <p className="mt-1 text-sm text-neutral-secondary">{subtitle}</p>
      <div className="mt-6 flex gap-8 border-b border-neutral-border">
        {(["discover", "my"] as const).map((id) => {
          const active = tab === id;
          return (
            <Link
              key={id}
              href={hubHref(id, searchParams)}
              className={cn(
                "relative pb-3 text-sm font-medium capitalize",
                active
                  ? "font-bold text-neutral-black"
                  : "text-neutral-placeholder hover:text-neutral-dark"
              )}
            >
              {id === "my" ? "My Events" : "Discover"}
              {active ? (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary-500" />
              ) : null}
            </Link>
          );
        })}
      </div>
    </header>
  );
});