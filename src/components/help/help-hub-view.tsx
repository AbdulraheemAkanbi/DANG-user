"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, Headphones, Search } from "lucide-react";

import { HelpStatusBadge } from "@/components/help/help-status-badge";
import { Button } from "@/components/ui/button";
import {
  HELP_POPULAR_LINKS,
  HELP_TOPICS,
  SUPPORT_REQUESTS,
} from "@/lib/help-data";
import { cn } from "@/lib/utils";

export function HelpHubView() {
  const recent = SUPPORT_REQUESTS.slice(0, 2);

  return (
    <div className="w-full pt-2">
      <section className="flex items-center justify-between rounded-[24px] bg-[linear-gradient(90deg,#EEEBFF_0%,#FFFFFF_100%)] md:py-8 p-4 md:px-10">
        <div className="relative z-10 w-[50%]">
          <h1 className="font-serif text-3xl font-bold text-neutral-black sm:text-4xl">
            Help & Support
          </h1>
          <p className="mt-2 text-sm text-neutral-secondary sm:text-base">
            Find answers, get support, and manage your requests.
          </p>
          <div className="relative mt-6">
            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-neutral-placeholder" />
            <input
              type="search"
              placeholder="Search help topics or ask a question..."
              className="w-full rounded-md border border-neutral-border bg-white py-3.5 pl-12 pr-4 text-sm shadow-sm outline-none focus:border-primary-400"
            />
          </div>
          <p className="mt-4 text-xs text-neutral-secondary">
            Popular:{" "}
            {HELP_POPULAR_LINKS.map((link) => (
              <React.Fragment key={link.href}>
               
                <Link
                  href={link.href}
                  className="font-medium text-primary-600 hover:underline bg-white rounded-md px-2.5 py-1 mx-1"
                >
                  {link.label}
                </Link>
              </React.Fragment>
            ))}
          </p>
        </div>
        <Headphones
          className="size-24 text-primary-200/80 sm:right-10 sm:size-32"
          strokeWidth={1}
        />
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold text-neutral-black">
          Popular Help Topics
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HELP_TOPICS.map((topic) => {
            const Icon = topic.icon;
            return (
              <li key={topic.slug}>
                <Link
                  href={`/help/topics/${topic.slug}`}
                  className="flex h-full flex-col rounded-[20px] border border-neutral-border bg-neutral-white p-5 transition-shadow hover:shadow-md"
                >
                  <span
                    className={cn(
                      "inline-flex size-11 items-center justify-center rounded-xl",
                      topic.iconBg
                    )}
                  >
                    <Icon className={cn("size-5", topic.iconColor)} />
                  </span>
                  <span className="mt-3 font-bold text-neutral-black">
                    {topic.title}
                  </span>
                  <span className="mt-1 flex-1 text-sm text-neutral-secondary">
                    {topic.hubDescription}
                  </span>
                  <span className="mt-3 text-sm font-semibold text-primary-600">
                    View articles →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-10 flex gap-4 md:flex-row flex-col">
        <div className="w-full rounded-[20px] border border-neutral-border bg-neutral-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-neutral-black">
              Your recent requests
            </h2>
            <Link
              href="/help/requests"
              className="text-sm font-semibold text-primary-600"
            >
              View all
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {recent.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/help/requests/${r.id}`}
                  className="flex items-center justify-between gap-3 hover:bg-neutral-surface/40"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">
                      {r.subject}
                    </span>
                    <span className="text-xs text-neutral-secondary">
                      {r.ticketId}
                    </span>
                  </span>
                  <HelpStatusBadge status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="w-full h-fit flex items-center gap-3 justify-between rounded-[20px] bg-[#3D2D6E] p-6 text-white">
          <div className=" bg-white rounded-lg h-14 w-14 flex items-center justify-center justify-self-center">
          <Headphones className="size-8 opacity-90 text-[#6B5BE6] h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold">Need more help?</p>
            <p className="text-sm text-white/80">
              Our support team is ready to help you 24/7.
            </p>
          </div>
          <Button
            variant="outline"
            className="mt-4 w-fit border-white/30 bg-white hover:bg-neutral-surface text-[#6B5BE6]"
            asChild
          >
            <Link href="/help/contact">Contact Support <ChevronRight className="size-4" /></Link>
          </Button>
        </div>
      </section>
    </div>
  );
}