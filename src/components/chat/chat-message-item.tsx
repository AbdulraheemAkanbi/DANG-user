"use client";

import * as React from "react";
import {
  Camera,
  FileText,
  Phone,
} from "lucide-react";

import { ChatLinkPreviewCard } from "@/components/chat/chat-link-preview-card";
import { ChatVoiceNotePlayer } from "@/components/chat/chat-voice-note-player";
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
        <div className="flex max-w-xs items-center gap-2 rounded-2xl border border-[#ECEBF2] bg-neutral-white px-4 py-3">
          <Camera className="size-5 text-rose-500" />
          <div>
            <p className="text-sm font-semibold">Missed Video Call</p>
            <p className="text-xs text-neutral-secondary">Tap to call back</p>
          </div>
        </div>
      );
    case "voice-note-out":
    case "voice-note-in": {
      const outbound = message.kind === "voice-note-out";
      return (
        <div className={cn("flex", outbound ? "justify-end" : "justify-start")}>
          <div>
            <ChatVoiceNotePlayer
              messageId={message.id}
              url={message.url}
              outbound={outbound}
              initialDuration={message.duration}
            />
            {outbound && message.receipt ? (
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
          </div>
        </div>
      );
    }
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
    case "media-in":
    case "media-out": {
      const outbound = message.kind === "media-out";
      return (
        <div className={cn("flex", outbound ? "justify-end" : "justify-start")}>
          <div className="max-w-[85%]">
            <ChatMediaBubble message={message} outbound={outbound} />
            {outbound && message.receipt ? (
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
          </div>
        </div>
      );
    }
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

function mediaItemsForMessage(
  message: Extract<ChatMessage, { kind: "media-in" | "media-out" }>,
) {
  if (message.mediaItems?.length) return message.mediaItems;
  return [
    {
      url: message.url,
      mediaType: message.mediaType,
      title: message.title,
    },
  ];
}

function ChatMediaBubble({
  message,
  outbound,
}: {
  message: Extract<ChatMessage, { kind: "media-in" | "media-out" }>;
  outbound: boolean;
}) {
  const items = mediaItemsForMessage(message);
  const images = items.filter((i) => i.mediaType === "image");
  const videos = items.filter((i) => i.mediaType === "video");
  const files = items.filter((i) => i.mediaType === "file");
  const caption = message.caption;

  const shellClass = cn(
    "overflow-hidden rounded-2xl",
    outbound
      ? cn("ring-1 ring-neutral-border", caption && "bg-primary-500 text-white")
      : "border border-[#ECEBF2] bg-neutral-white",
  );

  return (
    <div className={shellClass}>
      {images.length > 0 ? (
        <ChatImageAttachmentGrid
          urls={images.map((i) => i.url)}
          inbound={!outbound}
        />
      ) : null}
      {videos.map((item) => (
        <video
          key={item.url}
          src={item.url}
          controls
          playsInline
          preload="metadata"
          className="max-h-72 w-full bg-black"
        />
      ))}
      {files.map((item) => (
        <a
          key={item.url}
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "flex items-center gap-3 px-4 py-3",
            outbound
              ? "bg-primary-500 text-white"
              : "border-t border-[#ECEBF2] bg-neutral-white text-neutral-black",
          )}
        >
          <FileText className="size-5 shrink-0" />
          <span className="truncate text-sm font-medium">
            {item.title || "Document"}
          </span>
        </a>
      ))}
      {caption ? (
        <p
          className={cn(
            "px-3 py-2 text-sm",
            outbound
              ? "text-white"
              : "border-t border-[#ECEBF2] bg-neutral-white text-neutral-black",
          )}
        >
          {caption}
        </p>
      ) : null}
    </div>
  );
}

function ChatImageAttachmentGrid({
  urls,
  inbound,
}: {
  urls: string[];
  inbound?: boolean;
}) {
  if (urls.length === 1) {
    return (
      <a href={urls[0]} target="_blank" rel="noreferrer" className="block">
        {/* eslint-disable-next-line @next/next/no-img-element -- Stream CDN */}
        <img
          src={urls[0]}
          alt=""
          className="max-h-72 w-full object-cover"
        />
      </a>
    );
  }

  return (
    <div
      className={cn(
        inbound ? "grid gap-0.5 bg-[#ECEBF2]" : "grid gap-0.5 bg-neutral-border",
        urls.length === 2 ? "grid-cols-2" : "grid-cols-2",
      )}
    >
      {urls.map((url, index) => (
        <a
          key={`${url}-${index}`}
          href={url}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "block bg-neutral-white",
            urls.length === 3 && index === 2 ? "col-span-2" : "",
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- Stream CDN */}
          <img
            src={url}
            alt=""
            className={cn(
              "w-full object-cover",
              urls.length === 3 && index === 2 ? "max-h-40" : "aspect-square max-h-36",
            )}
          />
        </a>
      ))}
    </div>
  );
}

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