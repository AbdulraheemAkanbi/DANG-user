"use client";

import * as React from "react";
import Link from "next/link";
import { Pencil, Phone, Plus, Search } from "lucide-react";

import {
  ChatGroupRow,
  ChatPersonalRow,
} from "@/components/chat/chat-thread-row";
import {
  GROUP_THREADS,
  PERSONAL_THREADS,
  type MessagesTab,
} from "@/lib/chat-data";
import { cn } from "@/lib/utils";

type MessagesListPanelProps = {
  tab: MessagesTab;
  activeId?: string;
};

export const MessagesListPanel = React.memo(function MessagesListPanel({
  tab,
  activeId,
}: MessagesListPanelProps) {
  const base = tab === "group" ? "/circles" : "/chat";

  return (
    <div className="flex h-full w-full max-w-[340px] shrink-0 flex-col border-r border-neutral-border bg-neutral-background xl:max-w-[360px]">
      <div className="flex items-center justify-between px-4 pt-4">
        <h1 className="text-xl font-bold text-neutral-black">Messages</h1>
        <span className="flex items-center gap-1">
          {tab === "personal" ? (
            <button
              type="button"
              className="inline-flex size-9 items-center justify-center rounded-full text-neutral-dark hover:bg-neutral-surface"
              aria-label="Call"
            >
              <Phone className="size-5" />
            </button>
          ) : null}
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-full bg-primary-500 text-white"
            aria-label="New"
          >
            <Pencil className="size-4" />
          </button>
        </span>
      </div>

      <div className="mx-4 mt-4 inline-flex rounded-full border border-neutral-border bg-neutral-white p-1">
        <TabLink
          href="/chat"
          active={tab === "personal"}
          label="Personal"
          badge={12}
        />
        <TabLink
          href="/circles"
          active={tab === "group"}
          label="Group"
          badge={4}
        />
      </div>

      <div className="relative mx-4 mt-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder" />
        <input
          type="search"
          placeholder={tab === "group" ? "Search circles" : "Search messages"}
          className="h-10 w-full rounded-full border border-neutral-border bg-neutral-white pl-9 pr-3 text-sm outline-none placeholder:text-neutral-placeholder"
        />
      </div>

      <ul className="mt-3 flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
        {tab === "personal"
          ? PERSONAL_THREADS.map((thread) => {
              const href =
                thread.id === "inner-circle-promo"
                  ? "/circles/inner-circle"
                  : `${base}/${thread.id}`;
              return (
                <li key={thread.id}>
                  <ChatPersonalRow
                    thread={thread}
                    href={href}
                    active={activeId === thread.id}
                    promo={thread.id === "inner-circle-promo"}
                  />
                </li>
              );
            })
          : GROUP_THREADS.map((thread) => (
              <li key={thread.id}>
                <ChatGroupRow
                  thread={thread}
                  href={`${base}/${thread.id}`}
                  active={activeId === thread.id}
                />
              </li>
            ))}
      </ul>

      {tab === "group" ? (
        <Link
          href="/circles/new"
          className="mx-4 mb-4 flex items-center justify-center gap-2 rounded-full border border-primary-200 bg-primary-50 py-3 text-sm font-bold text-primary-700"
        >
          <Plus className="size-4" />
          New Circle
        </Link>
      ) : null}
    </div>
  );
});

const TabLink = React.memo(function TabLink({
  href,
  active,
  label,
  badge,
}: {
  href: string;
  active: boolean;
  label: string;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold transition-colors",
        active
          ? "bg-primary-500 text-white"
          : "text-neutral-secondary hover:text-neutral-dark"
      )}
    >
      {label}
      {badge !== undefined ? (
        <span
          className={cn(
            "rounded-full px-1.5 text-[10px] font-bold",
            active ? "bg-white/25" : "bg-neutral-surface text-neutral-secondary"
          )}
        >
          {badge}
        </span>
      ) : null}
    </Link>
  );
});