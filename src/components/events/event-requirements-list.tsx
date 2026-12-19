"use client";

import * as React from "react";
import { Check, ClipboardList } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";

export const EventRequirementsList = React.memo(function EventRequirementsList({
  items,
}: {
  items: string[];
}) {
  return (
    <>
      <h2 className="font-bold text-neutral-black">Event Requirements</h2>
      <p className="mt-2 text-sm text-neutral-secondary">
        Please come prepared with the following.
      </p>
      {items.length === 0 ? (
        <EmptyState
          compact
          className="mt-6 border-0 bg-transparent shadow-none"
          icon={ClipboardList}
          title="Nothing required"
          description="No items to bring or prepare for this event."
        />
      ) : (
        <ul className="mt-5 space-y-4">
          {items.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 text-sm text-neutral-black"
            >
              <span
                className="inline-flex size-5 shrink-0 items-center justify-center rounded-[4px] bg-primary-500 text-white"
                aria-hidden
              >
                <Check className="size-3.5" strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      )}
    </>
  );
});