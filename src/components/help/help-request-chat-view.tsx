"use client";

import * as React from "react";
import Link from "next/link";
import { Calendar, ChevronLeft, Clock, CreditCard } from "lucide-react";

import { HelpBreadcrumbs } from "@/components/help/help-breadcrumbs";
import { HelpStatusBadge } from "@/components/help/help-status-badge";
import { HelpSupportConversation } from "@/components/help/help-support-conversation";
import { Button } from "@/components/ui/button";
import type { SupportRequest } from "@/lib/help-data";
import { SUPPORT_MESSAGES } from "@/lib/help-data";

export function HelpRequestChatView({ request }: { request: SupportRequest }) {
  const messages = SUPPORT_MESSAGES[request.id] ?? [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-2 sm:px-6">
      <HelpBreadcrumbs
        items={[
          { label: "Help & Support", href: "/help" },
          { label: "My Requests", href: "/help/requests" },
          { label: "Support Team" },
        ]}
        className="mb-4"
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="rounded-[20px] border border-neutral-border bg-neutral-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-placeholder">{request.ticketId}</span>
            <HelpStatusBadge status={request.status} />
          </div>
          <h2 className="mt-3 font-bold">{request.subject}</h2>
          <p className="mt-2 text-sm text-neutral-secondary">{request.body}</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center gap-2 text-neutral-secondary">
              <CreditCard className="size-4" />
              {request.category}
            </li>
            <li className="flex items-center gap-2 text-neutral-secondary">
              <Calendar className="size-4" />
              {request.submittedAt} · {request.submittedTime}
            </li>
            <li className="flex items-center gap-2 text-neutral-secondary">
              <Clock className="size-4" />
              Last updated {request.lastUpdated}
            </li>
          </ul>
          <Button variant="outline" className="mt-6 w-full" asChild>
            <Link href={`/help/requests/${request.id}`}>View request details</Link>
          </Button>
          <Link
            href="/help/requests"
            className="mt-3 flex items-center gap-1 text-sm font-medium text-primary-600"
          >
            <ChevronLeft className="size-4" />
            Back to requests
          </Link>
        </aside>
        <div>
          <HelpSupportConversation
            messages={messages}
            resolved={request.status === "resolved"}
          />
        </div>
      </div>
    </div>
  );
}