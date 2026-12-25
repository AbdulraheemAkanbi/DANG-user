"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  MoreHorizontal,
  Phone,
  Search,
  Video,
} from "lucide-react";

import { useChatUi } from "@/components/chat/chat-context";
import { Avatar } from "@/components/ui/avatar";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { GroupThread, PersonalThread } from "@/lib/chat-data";
import { chatThreadMobileBack } from "@/lib/layout-breakpoints";
import { smartBackIconButtonClass } from "@/lib/navigation/smart-back";
import { cn } from "@/lib/utils";

export type ChatHeaderMenuActions = {
  onSearch?: () => void;
  onDeleteChat?: () => void;
  onLeaveGroup?: () => void;
  onToggleMute?: () => void;
  onToggleStar?: () => void;
  starLabel?: string;
  muteLabel?: string;
};

type PersonalHeaderProps = {
  thread: PersonalThread;
  infoHref: string;
  inboxBackHref?: string;
  onAudioCall?: () => void;
  onVideoCall?: () => void;
  menu?: ChatHeaderMenuActions;
};

export const ChatPersonalHeader = React.memo(function ChatPersonalHeader({
  thread,
  infoHref,
  inboxBackHref,
  onAudioCall,
  onVideoCall,
  menu,
}: PersonalHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-2 border-b border-neutral-border px-3 py-3 sm:gap-3 sm:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {inboxBackHref ? (
          <Link
            href={inboxBackHref}
            className={cn(smartBackIconButtonClass, chatThreadMobileBack)}
            aria-label="Back to messages"
          >
            <ChevronLeft className="size-5" strokeWidth={2} />
          </Link>
        ) : null}
      <Link href={infoHref} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar
          initials={thread.initials}
          color={thread.color}
          src={thread.avatarUrl}
          size="md"
        />
        <div className="min-w-0">
          <p className="truncate font-bold text-neutral-black">{thread.name}</p>
          {thread.online ? (
            <p className="text-xs text-emerald-600">Online</p>
          ) : null}
        </div>
      </Link>
      </div>
      <HeaderActions
        personal
        infoHref={infoHref}
        onAudioCall={onAudioCall}
        onVideoCall={onVideoCall}
        menu={menu}
      />
    </header>
  );
});

type GroupHeaderProps = {
  thread: GroupThread;
  inboxBackHref?: string;
  onAudioCall?: () => void;
  onVideoCall?: () => void;
  menu?: ChatHeaderMenuActions;
};

export const ChatGroupHeader = React.memo(function ChatGroupHeader({
  thread,
  inboxBackHref,
  onAudioCall,
  onVideoCall,
  menu,
}: GroupHeaderProps) {
  const { setRightPanel } = useChatUi();

  return (
    <header className="flex items-center justify-between gap-2 border-b border-neutral-border px-3 py-3 sm:gap-3 sm:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {inboxBackHref ? (
          <Link
            href={inboxBackHref}
            className={cn(smartBackIconButtonClass, chatThreadMobileBack)}
            aria-label="Back to circles"
          >
            <ChevronLeft className="size-5" strokeWidth={2} />
          </Link>
        ) : null}
      <button
        type="button"
        onClick={() => setRightPanel("group-info")}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <Avatar initials="IC" color="#817CE6" size="md" />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-bold">{thread.name}</span>
            {thread.private ? (
              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
                Private
              </span>
            ) : null}
          </p>
          <p className="text-xs text-neutral-secondary">
            {thread.memberCount} People ·{" "}
            <span className="text-emerald-600">{thread.activeCount} Active</span>
          </p>
        </div>
      </button>
      </div>
      <HeaderActions
        group
        circleId={thread.id}
        onAudioCall={onAudioCall}
        onVideoCall={onVideoCall}
        menu={menu}
      />
    </header>
  );
});

const HeaderActions = React.memo(function HeaderActions({
  personal,
  group,
  infoHref,
  circleId,
  onAudioCall,
  onVideoCall,
  menu,
}: {
  personal?: boolean;
  group?: boolean;
  infoHref?: string;
  circleId?: string;
  onAudioCall?: () => void;
  onVideoCall?: () => void;
  menu?: ChatHeaderMenuActions;
}) {
  const { setRightPanel } = useChatUi();

  return (
    <div className="relative flex shrink-0 items-center gap-1">
      <IconBtn icon={Search} label="Search" onClick={menu?.onSearch} />
      <IconBtn icon={Phone} label="Call" onClick={onAudioCall} />
      <IconBtn icon={Video} label="Video" onClick={onVideoCall} />
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full hover:bg-neutral-surface"
            aria-label="More"
          >
            <MoreHorizontal className="size-5" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={8}
          className="w-52 rounded-2xl border-neutral-border p-2 shadow-[0_8px_30px_rgba(26,26,26,0.12)]"
        >
          <ul>
            {personal ? (
              <>
                <MenuItem href={infoHref!} label="View info" />
                {menu?.onSearch ? (
                  <MenuItem label="Search in chat" onClick={menu.onSearch} />
                ) : null}
                {menu?.onToggleStar ? (
                  <MenuItem
                    label={menu.starLabel ?? "Star conversation"}
                    onClick={menu.onToggleStar}
                  />
                ) : null}
                {menu?.onDeleteChat ? (
                  <MenuItem
                    label="Delete chat"
                    danger
                    onClick={menu.onDeleteChat}
                  />
                ) : null}
              </>
            ) : null}
            {group ? (
              <>
                <MenuItem
                  label="Group info"
                  onClick={() => setRightPanel("group-info")}
                />
                <MenuItem
                  href={`/circles/${circleId}/info`}
                  label="Group info page"
                />
                <MenuItem
                  href={`/circles/${circleId}/media`}
                  label="Shared media"
                />
                {menu?.onToggleMute ? (
                  <MenuItem
                    label={menu.muteLabel ?? "Mute notifications"}
                    onClick={menu.onToggleMute}
                  />
                ) : null}
                {menu?.onLeaveGroup ? (
                  <MenuItem
                    label="Leave circle"
                    danger
                    onClick={menu.onLeaveGroup}
                  />
                ) : null}
              </>
            ) : null}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  );
});

function IconBtn({
  icon: Icon,
  label,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      disabled={!onClick}
      onClick={onClick}
      className="inline-flex size-10 items-center justify-center rounded-full hover:bg-neutral-surface disabled:opacity-40"
      aria-label={label}
    >
      <Icon className="size-5" />
    </button>
  );
}

function MenuItem({
  label,
  href,
  danger,
  onClick,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
}) {
  const className = cn(
    "block w-full rounded-xl px-3 py-2 text-left text-sm",
    danger ? "text-rose-600 hover:bg-rose-50" : "hover:bg-neutral-surface"
  );

  if (href) {
    return (
      <li>
        <PopoverClose asChild>
          <Link href={href} className={className}>
            {label}
          </Link>
        </PopoverClose>
      </li>
    );
  }

  return (
    <li>
      <PopoverClose asChild>
        <button type="button" className={className} onClick={onClick}>
          {label}
        </button>
      </PopoverClose>
    </li>
  );
}