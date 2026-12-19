"use client";

import * as React from "react";
import { Search } from "lucide-react";

import { HelpContactCta } from "@/components/help/help-contact-cta";
import { HelpFaqAccordion } from "@/components/help/help-faq-accordion";
import { HelpTopicHeader } from "@/components/help/help-topic-header";
import { getHelpTopic } from "@/lib/help-data";

export function HelpTopicView({ slug }: { slug: string }) {
  const topic = getHelpTopic(slug);
  const [query, setQuery] = React.useState("");
  const faqs = React.useMemo(() => {
    if (!topic) return [];
    const q = query.trim().toLowerCase();
    if (!q) return topic.faqs;
    return topic.faqs.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q)
    );
  }, [query, topic]);

  if (!topic) return null;

  return (
    <div className="w-full pb-10 pt-2">
      <HelpTopicHeader topic={topic} />
      <div className="relative mt-6">
        <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-neutral-placeholder" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search FAQs..."
          className="w-full rounded-full border border-neutral-border bg-neutral-white py-3 pl-12 pr-4 text-sm outline-none focus:border-primary-400"
        />
      </div>
      <div className="mt-6">
        <HelpFaqAccordion faqs={faqs} />
      </div>
      <HelpContactCta />
    </div>
  );
}