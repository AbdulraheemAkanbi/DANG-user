"use client";

import * as React from "react";
import { ChevronDown, CircleHelp } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";
import type { EventFaq } from "@/lib/events-data";
import { cn } from "@/lib/utils";

export const EventFaqAccordion = React.memo(function EventFaqAccordion({
  faqs,
  defaultOpenId = "1",
  showTitle = true,
}: {
  faqs: EventFaq[];
  defaultOpenId?: string;
  showTitle?: boolean;
}) {
  const firstId = faqs[0]?.id ?? defaultOpenId;
  const [openId, setOpenId] = React.useState(firstId);

  React.useEffect(() => {
    if (faqs[0]?.id) setOpenId(faqs[0].id);
  }, [faqs]);

  return (
    <section className={showTitle ? "mt-10" : undefined}>
      {showTitle ? <h2 className="font-bold text-neutral-black">FAQs</h2> : null}
      {faqs.length === 0 ? (
        <EmptyState
          compact
          className={cn(
            "border-0 bg-transparent shadow-none",
            showTitle ? "mt-4" : "mt-0",
          )}
          icon={CircleHelp}
          title="No FAQs yet"
          description="Organizers have not added questions and answers for this event."
        />
      ) : (
        <ul className={cn("divide-y divide-neutral-border", showTitle && "mt-4")}>
          {faqs.map((faq) => {
            const open = openId === faq.id;
            return (
              <li key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(open ? "" : faq.id)}
                  className="flex w-full items-center justify-between gap-3 py-4 text-left"
                >
                  <span className="font-semibold text-neutral-black">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-5 shrink-0 text-neutral-secondary transition-transform",
                      open && "rotate-180",
                    )}
                  />
                </button>
                {open ? (
                  <p className="pb-4 text-sm leading-relaxed text-neutral-secondary">
                    {faq.answer}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
});