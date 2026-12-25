"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, Pencil, Phone, Search } from "lucide-react";

import { useChatChannels } from "@/components/chat/use-chat-channels";
import { useChatStream } from "@/components/chat/chat-stream-provider";
import {
  ChatGroupRow,
  ChatPersonalRow,
} from "@/components/chat/chat-thread-row";
import {
  channelAvatarMeta,
  channelDisplaySubtitle,
  channelDisplayTitle,
  channelIsDm,
  channelIsInnerCircle,
  channelPreviewText,
  channelPreviewTime,
  channelUnread,
} from "@/lib/chat/channel-display";
import {
  chatThreadPath,
  circleThreadPath,
  encodeChannelKey,
} from "@/lib/chat/channel-route";
import { chatInboxListWidth } from "@/lib/layout-breakpoints";
import type { MessagesTab } from "@/lib/chat-data";
import { cn } from "@/lib/utils";

type MessagesListPanelConnectedProps = {
  tab: MessagesTab;
  activeKey?: string;
  className?: string;
};

export function MessagesListPanelConnected({
  tab,
  activeKey,
  className,
}: MessagesListPanelConnectedProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { userId } = useChatStream();
  const { channels, loading } = useChatChannels(tab);

  const groupTabHref = React.useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    if (
      parts[0] === "circles"
      && parts.length === 2
      && parts[1] !== "new"
    ) {
      return pathname;
    }
    return "/circles";
  }, [pathname]);

  const totalUnread = React.useMemo(
    () => channels.reduce((n, c) => n + channelUnread(c), 0),
    [channels],
  );

  const [listQuery, setListQuery] = React.useState("");

  const filteredChannels = React.useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    if (!q || !userId) return channels;
    return channels.filter((channel) => {
      const title = channelDisplayTitle(channel).toLowerCase();
      const subtitle = channelDisplaySubtitle(channel, userId).toLowerCase();
      const preview = channelPreviewText(channel).toLowerCase();
      return title.includes(q) || subtitle.includes(q) || preview.includes(q);
    });
  }, [channels, listQuery, userId]);

  return (
    <div
      className={cn(
        "flex h-full w-full min-w-0 flex-col border-r border-neutral-border bg-neutral-background",
        chatInboxListWidth,
        className,
      )}
    >
      <div className="flex items-center justify-between px-4 pt-4">
        <h1 className="text-xl font-bold text-neutral-black">Messages</h1>
        <span className="flex items-center gap-1">
          {tab === "personal" ? (
            <Link
              href="/chat/calls"
              className="inline-flex size-9 items-center justify-center rounded-full text-neutral-dark hover:bg-neutral-surface"
              aria-label="Calls"
            >
              <Phone className="size-5" />
            </Link>
          ) : null}
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-full bg-primary-500 text-white"
            aria-label="New"
            onClick={() => router.push("/sisters-near-you/search")}
          >
            <Pencil className="size-4" />
          </button>
        </span>
      </div>

      <div className="mx-4 mt-4 inline-flex rounded-full border border-neutral-border bg-neutral-white p-1">
        <TabLink href="/chat" active={tab === "personal"} label="Personal" badge={tab === "personal" ? totalUnread : undefined} />
        <TabLink href={groupTabHref} active={tab === "group"} label="Group" />
      </div>

      <h2 className="mx-4 mt-3 text-xs font-semibold text-neutral-secondary">
        <Link href="/chat/calls" className="hover:text-primary-500">
          Calls
        </Link>
        <span className="mx-2">·</span>
        <Link href="/chat/settings" className="hover:text-primary-500">
          Settings
        </Link>
      </h2>

      <div className="relative mx-4 mt-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder" />
        <input
          type="search"
          value={listQuery}
          onChange={(e) => setListQuery(e.target.value)}
          placeholder={tab === "group" ? "Search circles" : "Search messages"}
          className="h-10 w-full rounded-full border border-neutral-border bg-neutral-white pl-9 pr-3 text-sm outline-none placeholder:text-neutral-placeholder"
        />
      </div>

      {loading && channels.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="size-6 animate-spin text-primary-500" />
        </div>
      ) : (
        <ul className="mt-3 flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
          {channels.length === 0 ? (
            <li className="px-3 py-10 text-center">
              <p className="text-sm font-semibold text-neutral-black">
                No conversations yet
              </p>
              <p className="mt-1 text-xs text-neutral-secondary">
                Start chatting with members of your community.
              </p>
            </li>
          ) : null}
          {channels.length > 0 && filteredChannels.length === 0 ? (
            <li className="px-3 py-8 text-center">
              <p className="text-sm font-semibold text-neutral-black">
                No matches
              </p>
              <p className="mt-1 text-xs text-neutral-secondary">
                Try a different name or message preview.
              </p>
            </li>
          ) : null}
          {tab === "group" ? (
            <li className="px-2 pb-2">
              <Link
                href="/circles/new"
                className="flex items-center justify-center gap-2 rounded-full border border-primary-200 bg-primary-50 py-3 text-sm font-bold text-primary-700"
              >
                + New Circle
              </Link>
            </li>
          ) : null}
          {filteredChannels.map((channel) => {
            if (!userId) return null
            const ref = { type: channel.type, id: channel.id! }
            const key = encodeChannelKey(ref)
            const inner = channelIsInnerCircle(channel)
            const dm = channelIsDm(channel)
            const href =
              tab === "group" || inner || !dm
                ? circleThreadPath(ref)
                : chatThreadPath(ref)
            const meta = channelAvatarMeta(channel, userId)
            const active = activeKey === key

            if (tab === "personal" && dm && !inner) {
              const thread = {
                id: key,
                name: channelDisplayTitle(channel),
                handle: channelDisplaySubtitle(channel, userId),
                initials: meta.initials,
                color: meta.color,
                avatarUrl: meta.imageUrl,
                preview: channelPreviewText(channel),
                time: channelPreviewTime(channel),
                unread: channelUnread(channel) || undefined,
                online: meta.online,
              }
              return (
                <li key={key}>
                  <ChatPersonalRow thread={thread} href={href} active={active} />
                </li>
              )
            }

            const thread = {
              id: key,
              name: channelDisplayTitle(channel),
              preview: channelPreviewText(channel),
              time: channelPreviewTime(channel),
              unread: channelUnread(channel) || undefined,
              memberCount: Object.keys(channel.state.members).length,
              activeCount: Object.keys(channel.state.members).length,
              private: true,
              tagline: "",
            }
            return (
              <li key={key}>
                <ChatGroupRow thread={thread} href={href} active={active} />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  );
}

function TabLink({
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
        "relative flex-1 rounded-full px-3 py-1.5 text-center text-sm font-semibold",
        active
          ? "bg-primary-500 text-white"
          : "text-neutral-secondary hover:text-neutral-dark",
      )}
    >
      {label}
      {badge && badge > 0 ? (
        <span className="ml-1 text-[10px] opacity-90">({badge})</span>
      ) : null}
    </Link>
  );
}