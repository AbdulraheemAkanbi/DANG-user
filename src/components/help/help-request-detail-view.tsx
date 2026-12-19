"use client";

import * as React from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronLeft,
  Clock,
  CreditCard,
  Download,
} from "lucide-react";

import { HelpBreadcrumbs } from "@/components/help/help-breadcrumbs";
import { HelpStatusBadge } from "@/components/help/help-status-badge";
import { HelpSupportConversation } from "@/components/help/help-support-conversation";
import { Button } from "@/components/ui/button";
import type { SupportRequest } from "@/lib/help-data";
import { getHelpTopic, SUPPORT_MESSAGES } from "@/lib/help-data";

export function HelpRequestDetailView({ request }: { request: SupportRequest }) {
  const topic = getHelpTopic(request.categorySlug);
  const Icon = topic?.icon ?? CreditCard;
  const messages = SUPPORT_MESSAGES[request.id] ?? [];
  const resolved = request.status === "resolved";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-2 sm:px-6">
      <HelpBreadcrumbs
        items={[
          { label: "Help & Support", href: "/help" },
          { label: "My Requests", href: "/help/requests" },
          { label: "Request Details" },
        ]}
        className="mb-4"
      />
      <div className="flex items-center gap-3">
        <Link
          href="/help/requests"
          className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border bg-neutral-white hover:bg-neutral-surface"
          aria-label="Back"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <span>
          <span className="block text-xl font-bold">Request details</span>
          <span className="text-xs text-neutral-secondary">
            {request.ticketId} · Opened {request.submittedAt}
          </span>
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <article className="rounded-[20px] border border-neutral-border bg-neutral-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className={`inline-flex size-12 items-center justify-center rounded-2xl ${topic?.iconBg ?? "bg-violet-100"}`}
                >
                  <Icon
                    className={`size-6 ${topic?.iconColor ?? "text-violet-600"}`}
                  />
                </span>
                <div>
                  <h2 className="text-lg font-bold">{request.subject}</h2>
                  <HelpStatusBadge status={request.status} className="mt-2" />
                </div>
              </div>
            </div>
            <p className="mt-4 text-sm text-neutral-secondary">{request.body}</p>
            <dl className="mt-6 grid gap-3 sm:grid-cols-3">
              <Meta
                label="Category"
                value={request.category}
                icon={CreditCard}
              />
              <Meta
                label="Submitted on"
                value={`${request.submittedAt} - ${request.submittedTime}`}
                icon={Calendar}
              />
              <Meta
                label="Last updated"
                value={request.lastUpdated}
                icon={Clock}
              />
            </dl>
          </article>

          <section className="rounded-[20px] border border-neutral-border bg-neutral-white p-5 sm:p-6">
            <h3 className="font-bold">What you submitted</h3>
            <p className="mt-3 text-sm text-neutral-secondary">{request.body}</p>
          </section>

          {request.attachments?.length ? (
            <section className="rounded-[20px] border border-neutral-border bg-neutral-white p-5 sm:p-6">
              <h3 className="font-bold">Attachments</h3>
              <ul className="mt-3 space-y-2">
                {request.attachments.map((a) => (
                  <li
                    key={a.name}
                    className="flex items-center justify-between rounded-xl border border-neutral-border px-4 py-3"
                  >
                    <span className="text-sm font-medium">{a.name}</span>
                    <span className="flex items-center gap-2 text-xs text-neutral-secondary">
                      {a.size}
                      <button
                        type="button"
                        className="inline-flex size-8 items-center justify-center rounded-full hover:bg-neutral-surface"
                        aria-label="Download"
                      >
                        <Download className="size-4" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <Button variant="outline" className="w-full sm:hidden" asChild>
            <Link href={`/help/requests/${request.id}/chat`}>
              Open conversation
            </Link>
          </Button>
        </div>

        <div className="hidden lg:block">
          <h3 className="mb-3 text-sm font-bold text-neutral-secondary">
            Conversation with Support Team
          </h3>
          <HelpSupportConversation messages={messages} resolved={resolved} />
        </div>
      </div>
    </div>
  );
}

function Meta({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-xl border border-neutral-border bg-neutral-surface/50 px-3 py-3">
      <dt className="flex items-center gap-1.5 text-xs text-neutral-secondary">
        <Icon className="size-3.5" />
        {label}
      </dt>
      <dd className="mt-1 text-sm font-semibold">{value}</dd>
    </div>
  );
}