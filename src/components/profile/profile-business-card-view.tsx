"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Instagram,
  Mail,
  Pencil,
  Phone,
  QrCode,
  Share,
} from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MarketingThumbnail } from "@/components/ui/marketing-thumbnail";
import { SisterPageHeader } from "@/components/sisters/sister-page-header";
import type { ProfileRecord } from "@/lib/profile-data";
import {
  BUSINESS_CARD_CONTACTS,
  CROSSED_PATHS,
  profileHref,
} from "@/lib/profile-data";

type ProfileBusinessCardViewProps = {
  profile: ProfileRecord;
  isSelf: boolean;
};

const OWNER_STATS = [
  { label: "Card views", value: "1,232" },
  { label: "Saves", value: "86" },
  { label: "QR scans", value: "34" },
] as const;

export function ProfileBusinessCardView({
  profile,
  isSelf,
}: ProfileBusinessCardViewProps) {
  const [cardIndex, setCardIndex] = React.useState(0);
  const cardTitles = ["Amara Skins", "Folu & Thread"];

  return (
    <div className="min-h-full w-full bg-neutral-background pb-8">
      <SisterPageHeader
        title={isSelf ? "My Business Card" : "Business card"}
        subtitle={
          isSelf
            ? "Create and manage your digital business card and contact information."
            : `${profile.name} • ${cardTitles.length} cards`
        }
        backHref={profileHref(profile)}
      />

      <div className="mt-4 max-w-md">
        <BusinessGradientCard profile={profile} title={cardTitles[cardIndex]} />

        {isSelf ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="brand" className="min-w-[140px] flex-1 rounded-full">
              <Pencil className="size-4" />
              Edit Card
            </Button>
          </div>
        ) : null}

        <BusinessCarouselNav
          cardIndex={cardIndex}
          total={cardTitles.length}
          onPrev={() => setCardIndex((i) => Math.max(0, i - 1))}
          onNext={() => setCardIndex((i) => Math.min(cardTitles.length - 1, i + 1))}
        />

        {isSelf ? (
          <div className="mt-6 grid grid-cols-3 gap-2">
            {OWNER_STATS.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-neutral-border bg-neutral-white p-3 text-center"
              >
                <p className="text-lg font-bold text-neutral-black">{s.value}</p>
                <p className="text-[10px] text-neutral-secondary">{s.label}</p>
                <p className="mt-0.5 text-[9px] text-neutral-placeholder">Last 30 days</p>
              </div>
            ))}
          </div>
        ) : null}

        <h2 className="mt-8 text-sm font-bold text-neutral-black">
          {isSelf ? "Reach me" : "Reach her"}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {BUSINESS_CARD_CONTACTS.map((item) => (
            <ContactTile key={item.id} item={item} />
          ))}
        </div>

        {isSelf ? (
          <p className="mt-4 flex items-center gap-2 rounded-xl bg-primary-50 px-3 py-2 text-xs text-primary-800">
            <QrCode className="size-4 shrink-0" />
            People can scan your QR code at events to save your contact details.
          </p>
        ) : null}
      </div>

      {!isSelf ? (
        <div className="mt-8 space-y-3 px-4 xl:hidden">
          <ActionBtn primary icon={Download} label="Save to contacts" />
          <ActionBtn icon={Share} label="Share card" />
        </div>
      ) : null}
    </div>
  );
}

function BusinessGradientCard({
  profile,
  title,
}: {
  profile: ProfileRecord;
  title: string;
}) {
  return (
    <article className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-500 via-primary-600 to-primary-800 p-6 text-white shadow-lg">
      <div className="flex items-start justify-between">
        <span className="text-sm font-bold">Dang!</span>
        <span className="grid size-14 grid-cols-3 gap-0.5 rounded-lg bg-white/90 p-1">
          {Array.from({ length: 9 }).map((_, i) => (
            <span key={i} className="size-2.5 rounded-sm bg-neutral-black/80" />
          ))}
        </span>
      </div>
      <div className="mt-8 flex gap-4">
        <Avatar
          initials={profile.initials}
          color={profile.color}
          src={profile.avatarSrc}
          size="xl"
          className="size-16 border-2 border-white/30"
        />
        <div>
          <p className="text-lg font-bold">{profile.name}</p>
          <p className="text-sm text-white/90">Founder & CEO</p>
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-2 text-xs text-white/85">
            Clean beauty for African skin.
          </p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <span className="rounded-full border border-white/40 px-2.5 py-0.5 text-xs">
          Beauty
        </span>
        <span className="rounded-full border border-white/40 px-2.5 py-0.5 text-xs">
          Skincare
        </span>
      </div>
      <p className="mt-4 text-right text-xs text-white/80">Lagos, Nigeria</p>
    </article>
  );
}

function BusinessCarouselNav({
  cardIndex,
  total,
  onPrev,
  onNext,
}: {
  cardIndex: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="mt-4 flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={onPrev}
        className="inline-flex size-9 items-center justify-center rounded-full border border-neutral-border bg-neutral-white"
        aria-label="Previous card"
      >
        <ChevronLeft className="size-4" />
      </button>
      <div className="flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={
              i === cardIndex
                ? "size-2 rounded-full bg-primary-500"
                : "size-2 rounded-full bg-neutral-border"
            }
          />
        ))}
      </div>
      <button
        type="button"
        onClick={onNext}
        className="inline-flex size-9 items-center justify-center rounded-full border border-neutral-border bg-neutral-white"
        aria-label="Next card"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}

function ContactTile({
  item,
}: {
  item: (typeof BUSINESS_CARD_CONTACTS)[number];
}) {
  const Icon =
    item.id === "wa"
      ? Phone
      : item.id === "ig"
        ? Instagram
        : item.id === "email"
          ? Mail
          : LinkIcon;

  return (
    <a
      href="#"
      className="dang-surface flex items-center gap-3 bg-neutral-white p-4 transition-colors hover:bg-neutral-white/95"
    >
      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary-500">
        <Icon className="size-5" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-neutral-black">
          {item.label}
        </span>
        <span className="block truncate text-xs text-neutral-secondary">
          {item.value}
        </span>
      </span>
      <ChevronRight className="size-4 text-neutral-placeholder" />
    </a>
  );
}

function LinkIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function ActionBtn({
  primary,
  icon: Icon,
  label,
}: {
  primary?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <button
      type="button"
      className={
        primary
          ? "flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary-500 text-sm font-bold text-white"
          : "flex h-11 w-full items-center justify-center gap-2 rounded-full border border-neutral-border bg-neutral-white text-sm font-bold text-neutral-black"
      }
    >
      <Icon className="size-4" />
      {label}
    </button>
  );
}

export function ProfileBusinessCardAside() {
  return (
    <div className="flex flex-col gap-4">
      <section className="dang-surface bg-neutral-white p-4">
        <div className="flex flex-col gap-2">
          <ActionBtn primary icon={Download} label="Save to contacts" />
          <ActionBtn icon={Share} label="Share card" />
        </div>
      </section>

      <section className="dang-surface bg-neutral-white p-4">
        <h2 className="text-sm font-bold text-neutral-black">
          Where you crossed paths
        </h2>
        <ul className="mt-3 space-y-3">
          {CROSSED_PATHS.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="flex items-center gap-3 rounded-xl transition-colors hover:bg-neutral-surface/80"
              >
                <MarketingThumbnail
                  seed={`path-${item.id}`}
                  className="size-12 shrink-0 rounded-xl"
                  sizes="48px"
                />
                <div className="min-w-0 flex-1 py-0.5">
                  <p className="text-sm font-bold text-neutral-black">{item.name}</p>
                  <p className="text-xs text-neutral-secondary">{item.meta}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}