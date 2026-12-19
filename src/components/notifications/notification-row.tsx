"use client";

import * as React from "react";
import Link from "next/link";
import {
  Calendar,
  Flame,
  Megaphone,
  ShieldAlert,
} from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { NotificationItem } from "@/lib/notifications-data";
import { useAuthSession } from "@/app/signin/request";
import {
  authorProfilePath,
  profileViewerFromSession,
} from "@/lib/profile-routes";
import { cn } from "@/lib/utils";

type NotificationRowProps = {
  item: NotificationItem;
  onOpen?: () => void;
};

export const NotificationRow = React.memo(function NotificationRow({
  item,
  onOpen,
}: NotificationRowProps) {
  const body = (
    <>
      <NotificationLeading item={item} />
      <div className="min-w-0 flex-1">
        <NotificationBody item={item} />
      </div>
      <time className="shrink-0 pt-0.5 text-xs text-neutral-placeholder">
        {item.timeAgo}
      </time>
    </>
  );

  const className = cn(
    "flex items-start gap-3 border-b border-neutral-border px-4 py-4 last:border-b-0 sm:gap-4",
    item.unread ? "bg-primary-50" : "bg-neutral-surface",
    onOpen && "cursor-pointer transition-colors hover:brightness-[0.99]",
  );

  return (
    <article
      className={className}
      role={onOpen ? "button" : undefined}
      tabIndex={onOpen ? 0 : undefined}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (onOpen && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      {body}
    </article>
  );
});

function NotificationLeading({ item }: { item: NotificationItem }) {
  const { data: session } = useAuthSession();
  const viewer = profileViewerFromSession(session);

  if (item.actor) {
    const sister = {
      id: item.actor.id,
      name: item.actor.name,
      handle: item.actor.handle,
      role: "",
      location: "",
      initials: item.actor.initials,
      color: item.actor.color,
    };
    return (
      <Link
        href={authorProfilePath(sister, viewer)}
        className="inline-flex size-10 shrink-0 items-center justify-center"
      >
        <Avatar
          initials={item.actor.initials}
          color={item.actor.color}
          size="md"
          className="size-10"
        />
      </Link>
    );
  }

  return <SystemIcon kind={item.kind} />;
}

function SystemIcon({ kind }: { kind: NotificationItem["kind"] }) {
  const className =
    "flex size-10 shrink-0 items-center justify-center rounded-full text-white";

  if (kind === "live") {
    return (
      <span className={cn(className, "bg-primary-500")}>
        <Calendar className="size-5" strokeWidth={1.75} />
      </span>
    );
  }
  if (kind === "moderation") {
    return (
      <span className={cn(className, "bg-error")}>
        <ShieldAlert className="size-5" strokeWidth={1.75} />
      </span>
    );
  }
  if (kind === "streak") {
    return (
      <span className={cn(className, "bg-warning")}>
        <Flame className="size-5" strokeWidth={1.75} />
      </span>
    );
  }
  if (kind === "promo") {
    return (
      <span className={cn(className, "bg-tertiary-600")}>
        <Megaphone className="size-5" strokeWidth={1.75} />
      </span>
    );
  }
  return (
    <span className={cn(className, "bg-primary-400")}>
      <Megaphone className="size-5" strokeWidth={1.75} />
    </span>
  );
}

function NotificationHeadline({ item }: { item: NotificationItem }) {
  const headline = item.headline;
  if (!headline) return null;

  if (item.actor && headline.startsWith(item.actor.name)) {
    const rest = headline.slice(item.actor.name.length).trimStart();
    return (
      <p className="text-sm text-neutral-black">
        <span className="font-bold">{item.actor.name}</span>
        {rest ? <> {rest}</> : null}
      </p>
    );
  }

  return (
    <p className="text-sm font-bold text-neutral-black">{headline}</p>
  );
}

function NotificationBody({ item }: { item: NotificationItem }) {
  if (item.kind === "promo") {
    return (
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-neutral-black">
          {item.promoTitle}
        </p>
        {item.promoImageUrl ? (
          <img
            src={item.promoImageUrl}
            alt=""
            className="mt-3 aspect-[16/7] w-full rounded-2xl object-cover"
          />
        ) : (
          <div
            className={cn(
              "mt-3 aspect-[16/7] w-full overflow-hidden rounded-2xl",
              item.promoImageClass,
            )}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <NotificationHeadline item={item} />
      {item.preview ? (
        <p className="mt-1 text-sm leading-relaxed text-neutral-secondary">
          {item.preview}
        </p>
      ) : null}
      {item.showFollowBack ? (
        <Button
          type="button"
          variant="brand"
          size="sm"
          className="mt-3 h-9 rounded-full px-5"
        >
          Follow back
        </Button>
      ) : null}
    </div>
  );
}