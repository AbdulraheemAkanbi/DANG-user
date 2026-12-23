"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Lock, Search } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import type { LifestyleReview, PastDrop, TesterHistoryItem } from "@/lib/lifestyle-data";
import { cn } from "@/lib/utils";

export const PRODUCT_THUMB_CLASS =
  "size-12 shrink-0 rounded-xl bg-[#D4A574] sm:size-14";

export function LifestyleAsideSearch() {
  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder" />
      <input
        type="search"
        placeholder="Search Dang Lifestyle"
        className="h-11 w-full rounded-full border border-neutral-border bg-neutral-white pl-10 pr-4 text-sm outline-none placeholder:text-neutral-placeholder focus:border-primary-400"
        aria-label="Search Dang Lifestyle"
      />
    </div>
  );
}

type PageHeaderProps = {
  backHref: string;
  title: string;
  subtitle?: string;
};

export function LifestylePageHeader({
  backHref,
  title,
  subtitle,
}: PageHeaderProps) {
  return (
    <div className="flex items-start gap-3 pt-2 sm:pt-4">
      <Link
        href={backHref}
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface"
        aria-label="Back"
      >
        <ArrowLeft className="size-5" />
      </Link>
      <div className="min-w-0 pt-0.5">
        <h1 className="text-xl font-bold text-neutral-black sm:text-2xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-0.5 text-sm text-neutral-secondary">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}

export function LifestyleProductThumb({
  className,
  large,
  imageUrl,
}: {
  className?: string;
  large?: boolean;
  imageUrl?: string | null;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-[#D4A574]",
        large
          ? "aspect-[4/3] w-full rounded-2xl"
          : PRODUCT_THUMB_CLASS,
        className
      )}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
    </div>
  );
}

export function LifestyleProductRow({
  name,
  meta,
  metaClassName,
  href,
  action,
}: {
  name: string;
  meta?: string;
  metaClassName?: string;
  href?: string;
  action?: React.ReactNode;
}) {
  const inner = (
    <>
      <LifestyleProductThumb />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-neutral-black">{name}</p>
        {meta ? (
          <p className={cn("text-xs text-neutral-secondary", metaClassName)}>
            {meta}
          </p>
        ) : null}
      </div>
      {action}
    </>
  );

  const className =
    "flex w-full items-center gap-3 rounded-xl text-left transition-colors";

  if (href) {
    return (
      <Link href={href} className={cn(className, "hover:opacity-90")}>
        {inner}
      </Link>
    );
  }

  return <div className={className}>{inner}</div>;
}

export function StarsRow({
  rating,
  max = 5,
  interactive,
  onChange,
}: {
  rating: number;
  max?: number;
  interactive?: boolean;
  onChange?: (n: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }, (_, i) => {
        const filled = i < rating;
        const star = (
          <span
            key={i}
            className={cn(
              "text-2xl leading-none",
              filled ? "text-amber-400" : "text-neutral-border"
            )}
          >
            ★
          </span>
        );
        if (interactive && onChange) {
          return (
            <button
              key={i}
              type="button"
              className="rounded p-0.5 transition-transform hover:scale-110"
              onClick={() => onChange(i + 1)}
              aria-label={`Rate ${i + 1} stars`}
            >
              {star}
            </button>
          );
        }
        return <span key={i}>{star}</span>;
      })}
    </div>
  );
}

export function ReviewCard({ review }: { review: LifestyleReview }) {
  return (
    <article className="border-t border-neutral-border pt-4 first:border-0 first:pt-0">
      <div className="flex gap-3">
        <Avatar
          initials={review.initials}
          color={review.color}
          size="sm"
          className="size-9"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-neutral-black">
              {review.author}
            </span>
            <StarsRow rating={review.rating} />
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-dark">
            {review.quote}
          </p>
        </div>
      </div>
    </article>
  );
}

export function PastDropRow({ drop }: { drop: PastDrop }) {
  return (
    <LifestyleProductRow name={drop.name} meta={drop.statusLabel} />
  );
}

export function TesterHistoryRow({ item }: { item: TesterHistoryItem }) {
  const meta =
    item.status === "due"
      ? item.statusLabel
      : `${item.statusLabel} • ${item.meta}`;
  return (
    <LifestyleProductRow
      name={item.name}
      meta={meta}
      metaClassName={
        item.status === "due" ? "font-medium text-primary-600" : undefined
      }
      href={
        item.status === "due"
          ? `/lifestyle/feedback/${item.slug}`
          : undefined
      }
    />
  );
}

export function MembersOnlyBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-neutral-black/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm",
        className
      )}
    >
      <Lock className="size-3" strokeWidth={2.5} />
      members only
    </span>
  );
}

export function SectionLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-0.5 text-xs font-bold uppercase tracking-wide text-neutral-secondary hover:text-neutral-dark"
    >
      {children}
      <ChevronRight className="size-4" />
    </Link>
  );
}