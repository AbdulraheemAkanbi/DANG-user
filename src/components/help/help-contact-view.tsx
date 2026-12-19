"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, CloudUpload, Send } from "lucide-react";

import { HelpBreadcrumbs } from "@/components/help/help-breadcrumbs";
import { Button } from "@/components/ui/button";
import { CONTACT_CATEGORIES } from "@/lib/help-data";

const DEFAULT_CATEGORY = "Events & Hangouts";
const DEFAULT_SUBJECT = "I can't access a virtual event I registered for.";
const DEFAULT_BODY =
  "I registered for the event but the join link isn't working. Please help.";

export function HelpContactView() {
  const router = useRouter();
  const [category, setCategory] = React.useState(DEFAULT_CATEGORY);
  const [subject, setSubject] = React.useState(DEFAULT_SUBJECT);
  const [body, setBody] = React.useState(DEFAULT_BODY);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/help/contact/submitted");
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-10 pt-2 sm:px-6">
      <HelpBreadcrumbs
        items={[
          { label: "Help & Support", href: "/help" },
          { label: "Contact Support" },
        ]}
        className="mb-4"
      />
      <div className="flex items-start gap-3">
        <Link
          href="/help"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white hover:bg-neutral-surface"
          aria-label="Back"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Contact Support</h1>
          <p className="mt-1 text-sm text-neutral-secondary">
            We&apos;re here to help! Tell us what&apos;s going on and we&apos;ll
            get back to you as soon as possible.
          </p>
        </div>
      </div>

      <form
        onSubmit={onSubmit}
        className="mt-8 space-y-5 rounded-[20px] border border-neutral-border bg-neutral-white p-5 sm:p-6"
      >
        <Field label="Category">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-neutral-border bg-white px-4 py-3 text-sm outline-none focus:border-primary-400"
          >
            {CONTACT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Subject (Optional)">
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-xl border border-neutral-border px-4 py-3 text-sm outline-none focus:border-primary-400"
          />
        </Field>
        <Field label="Tell us more (Optional)">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value.slice(0, 2000))}
            rows={5}
            className="w-full resize-none rounded-xl border border-neutral-border px-4 py-3 text-sm outline-none focus:border-primary-400"
          />
          <p className="mt-1 text-right text-xs text-neutral-placeholder">
            {body.length}/2000
          </p>
        </Field>
        <Field label="Attachments (Optional)">
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-border bg-neutral-surface/40 px-4 py-8 text-center">
            <CloudUpload className="size-8 text-neutral-placeholder" />
            <p className="mt-2 text-sm text-neutral-secondary">
              Upload a screenshot or file (PNG, JPG or PDF — up to 10MB)
            </p>
            <Button type="button" variant="outline" className="mt-3" size="sm">
              Browse
            </Button>
          </div>
        </Field>
        <Button type="submit" variant="brand" className="w-full" size="lg">
          <Send className="size-4" />
          Send request
        </Button>
      </form>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-neutral-black">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}