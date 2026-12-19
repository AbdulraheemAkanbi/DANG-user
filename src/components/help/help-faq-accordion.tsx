"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";

import type { HelpFaq } from "@/lib/help-data";
import { cn } from "@/lib/utils";

type HelpFaqAccordionProps = {
  faqs: HelpFaq[];
  defaultOpenId?: string;
};

export const HelpFaqAccordion = React.memo(function HelpFaqAccordion({
  faqs,
  defaultOpenId = "1",
}: HelpFaqAccordionProps) {
  const [openId, setOpenId] = React.useState(defaultOpenId);

  return (
    <ul className="space-y-3">
      {faqs.map((faq, index) => {
        const open = openId === faq.id;
        return (
          <li key={faq.id}>
            <button
              type="button"
              onClick={() => setOpenId(open ? "" : faq.id)}
              className={cn(
                "flex w-full items-center gap-4 rounded-2xl border px-4 py-4 text-left transition-colors",
                open
                  ? "border-primary-200 bg-primary-50/60"
                  : "border-neutral-border bg-neutral-white hover:bg-neutral-surface/50"
              )}
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  open
                    ? "bg-primary-500 text-white"
                    : "bg-neutral-surface text-neutral-dark"
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 font-semibold text-neutral-black">
                {faq.question}
              </span>
              <ChevronDown
                className={cn(
                  "size-5 shrink-0 text-neutral-secondary transition-transform",
                  open && "rotate-180"
                )}
              />
            </button>
            {open ? (
              <div className="mx-2 mt-2 rounded-2xl bg-primary-50/40 px-5 py-4 text-sm text-neutral-dark">
                <p>{faq.answer}</p>
                <p className="mt-4 text-xs text-neutral-secondary">
                  Was this helpful?{" "}
                  <button
                    type="button"
                    className="font-semibold text-primary-600 hover:underline"
                  >
                    Yes
                  </button>{" "}
                  <button
                    type="button"
                    className="font-semibold text-primary-600 hover:underline"
                  >
                    No
                  </button>
                </p>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
});