"use client";

import * as React from "react";
import {
  Camera,
  Phone,
  Play,
} from "lucide-react";

import { ChatLinkPreviewCard } from "@/components/chat/chat-link-preview-card";
import { ChatLinkPreviewMessage } from "@/components/chat/chat-link-preview-message";
import { Avatar } from "@/components/ui/avatar";
import type { ChatMessage } from "@/lib/chat-data";
import { cn } from "@/lib/utils";

type ChatMessageItemProps = {
  message: ChatMessage;
  /** Personal DM: bubbles only. Group/circle: avatars + sender names. */
  layout?: "personal" | "group";
};

export const ChatMessageItem = React.memo(function ChatMessageItem({
  message,
  layout = "group",
}: ChatMessageItemProps) {
  switch (message.kind) {
    case "divider-date":
      return (
        <p className="py-2 text-center text-xs text-neutral-placeholder">
          {message.label}
        </p>
      );
    case "divider-new":
      return (
        <div className="flex items-center gap-3 py-3">
          <span className="h-px flex-1 bg-rose-200" />
          <span className="text-xs font-medium text-rose-500">New Message</span>
          <span className="h-px flex-1 bg-rose-200" />
        </div>
      );
    case "text-in":
      if (layout === "personal") {
        return (
          <div className="flex">
            <div className="max-w-[85%]">
              <div className="rounded-2xl rounded-tl-md border border-[#ECEBF2] bg-neutral-white px-4 py-3">
                {message.quote ? (
                  <p className="mb-2 border-l-2 border-[#ECEBF2] pl-2 text-xs text-neutral-secondary">
                    {message.quote}
                  </p>
                ) : null}
                <p className="text-sm text-neutral-black">{message.text}</p>
              </div>
              {message.reactions?.length ? (
                <Reactions reactions={message.reactions} />
              ) : null}
            </div>
          </div>
        );
      }
      return (
        <div className="flex gap-2">
          <Avatar
            initials={message.senderInitials}
            color={message.senderColor}
            src={message.senderAvatarUrl}
            size="sm"
          />
          <div className="max-w-[85%]">
            <p className="mb-1 text-xs text-neutral-secondary">
              <span className="font-bold text-neutral-black">
                {message.sender}
              </span>
              {message.admin ? (
                <span className="ml-2 rounded bg-primary-100 px-1.5 py-0.5 text-[10px] font-bold text-primary-600">
                  Admin
                </span>
              ) : null}
              <span className="ml-2">{message.time}</span>
            </p>
            <div className="rounded-2xl rounded-tl-md bg-neutral-white px-4 py-3 shadow-sm ring-1 ring-neutral-border/60">
              {message.quote ? (
                <p className="mb-2 border-l-2 border-primary-300 pl-2 text-xs text-neutral-secondary">
                  {message.quote}
                </p>
              ) : null}
              <p className="text-sm text-neutral-black">{message.text}</p>
            </div>
            {message.reactions?.length ? (
              <Reactions reactions={message.reactions} />
            ) : null}
          </div>
        </div>
      );
    case "text-out":
      return (
        <div className="flex justify-end">
          <div className="max-w-[85%]">
            {layout === "group" && message.time ? (
              <p className="mb-1 text-right text-xs text-neutral-secondary">
                You · {message.time}
              </p>
            ) : null}
            <div className="rounded-2xl rounded-tr-md bg-primary-500 px-4 py-3 text-sm text-white">
              {message.text}
            </div>
            {message.receipt ? (
              <p
                className={cn(
                  "mt-1 text-right text-[10px] font-medium",
                  message.receipt === "read"
                    ? "text-emerald-600"
                    : "text-neutral-secondary",
                )}
              >
                {message.receipt === "read" ? "✓✓ Read" : "✓ Sent"}
              </p>
            ) : null}
            {message.reactions?.length ? (
              <Reactions reactions={message.reactions} alignRight />
            ) : null}
          </div>
        </div>
      );
    case "audio-call-ended":
      return (
        <div className="ml-auto flex max-w-xs items-center gap-2 rounded-2xl bg-primary-500 px-4 py-3 text-white">
          <Phone className="size-4" />
          <div>
            <p className="text-sm font-semibold">Audio Call Ended</p>
            <p className="text-xs text-white/80">{message.duration}</p>
          </div>
        </div>
      );
    case "missed-video":
      return (
        <div className="flex max-w-xs items-center gap-2 rounded-2xl bg-neutral-white px-4 py-3 ring-1 ring-neutral-border">
          <Camera className="size-5 text-rose-500" />
          <div>
            <p className="text-sm font-semibold">Missed Video Call</p>
            <p className="text-xs text-neutral-secondary">Tap to call back</p>
          </div>
        </div>
      );
    case "voice-note-out":
      return (
        <div className="ml-auto flex max-w-xs items-center gap-3 rounded-full bg-primary-500 px-4 py-2.5 text-white">
          <Play className="size-4" />
          <span className="h-1.5 flex-1 rounded-full bg-white/40">
            <span className="block h-full w-2/3 rounded-full bg-white" />
          </span>
          <span className="text-xs tabular-nums">{message.duration}</span>
        </div>
      );
    case "link-card-out":
      return (
        <ChatLinkPreviewCard
          title={message.title}
          path={message.href ?? message.url}
          imageUrl={message.imageUrl}
          imageTone={message.imageTone}
          outbound
          receipt={message.receipt ?? (message.sent ? "sent" : undefined)}
        />
      );
    case "link-card-in":
      return (
        <ChatLinkPreviewCard
          title={message.title}
          path={message.href ?? message.url}
          imageUrl={message.imageUrl}
          imageTone={message.imageTone}
          outbound={false}
        />
      );
    case "link-preview":
      return <ChatLinkPreviewMessage message={message} />;
    case "audio-call-live":
      return (
        <div className="rounded-2xl bg-primary-500 px-4 py-3 text-white">
          <p className="text-sm font-bold">Ongoing Audio Call</p>
          <p className="mt-1 text-xs text-white/85">
            {message.starter} started · {message.listening} listening
          </p>
          <button
            type="button"
            className="mt-3 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-primary-600"
          >
            Join
          </button>
        </div>
      );
    default:
      return null;
  }
});

function Reactions({
  reactions,
  alignRight,
}: {
  reactions: { emoji: string; count: number }[];
  alignRight?: boolean;
}) {
  return (
    <div
      className={cn(
        "mt-1 flex flex-wrap gap-1",
        alignRight && "justify-end"
      )}
    >
      {reactions.map((r) => (
        <span
          key={r.emoji}
          className="rounded-full bg-neutral-surface px-2 py-0.5 text-xs"
        >
          {r.emoji} {r.count}
        </span>
      ))}
    </div>
  );
}