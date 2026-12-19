"use client";

import * as React from "react";
import {
  Briefcase,
  Calendar,
  Globe,
  Heart,
  MapPin,
  ShoppingBag,
  Sparkles,
  UserRound,
} from "lucide-react";

import { ProfileReplyThreadView } from "@/components/profile/profile-reply-thread";
import type { ProfileMembershipBadge, ProfileRecord } from "@/lib/profile-data";
import { AMARA_REPLY_THREADS } from "@/lib/profile-data";
import { profileJoinedDetail } from "@/lib/dates/format-member-joined";
import { formatFaithTraditionLabel } from "@/lib/users/faith-tradition";
import { cn } from "@/lib/utils";

type ProfileAboutTabProps = {
  profile: ProfileRecord;
  isSelf?: boolean;
};

export function ProfileAboutTab({ profile, isSelf }: ProfileAboutTabProps) {
  const firstName = profile.name.split(" ")[0] ?? profile.name;
  const about = profile.about;
  const aboutParagraph =
    about?.aboutParagraph ?? profile.bio;
  const website =
    about?.website ?? profile.links[0]?.url?.replace(/^https?:\/\//, "");
  const joinedLabel = profileJoinedDetail(profile.joined);

  return (
    <div className="flex flex-col gap-4">
      <section className="dang-surface bg-neutral-white p-5 sm:p-6">
        <h2 className="text-base font-bold text-neutral-black">
          About {firstName}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-neutral-secondary">
          {aboutParagraph}
        </p>
      </section>

      <section className="dang-surface bg-neutral-white p-5 sm:p-6">
        <h2 className="text-base font-bold text-neutral-black">Details</h2>
        <ul className="mt-4 space-y-3.5">
          <DetailRow icon={MapPin} label="Location" value={profile.location} />
          <DetailRow icon={Calendar} label="Joined" value={joinedLabel} />
          {website ? (
            <DetailRow
              icon={Globe}
              label="Website"
              value={
                <a
                  href={`https://${website}`}
                  className="font-medium text-primary-600 hover:underline"
                >
                  {website}
                </a>
              }
            />
          ) : null}
          {about?.businessLine ? (
            <DetailRow
              icon={Briefcase}
              label="Business"
              value={about.businessLine}
            />
          ) : null}
          <DetailRow icon={UserRound} label="Role" value={profile.role} />
          {profile.faithTradition ? (
            <DetailRow
              icon={Heart}
              label="Faith tradition"
              value={formatFaithTraditionLabel(profile.faithTradition)}
            />
          ) : null}
        </ul>
      </section>

      {about ? (
        <section className="dang-surface bg-neutral-white p-5 sm:p-6">
          <h2 className="text-base font-bold text-neutral-black">
            Interests & Badges
          </h2>
          <p className="mt-4 text-xs font-bold uppercase tracking-wide text-neutral-placeholder">
            Interests
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {about.interests.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700"
              >
                {tag}
              </span>
            ))}
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-wide text-neutral-placeholder">
            Badges & Circles
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {about.membershipBadges.map((badge) => (
              <MembershipBadgeCard key={badge.id} badge={badge} />
            ))}
          </div>
        </section>
      ) : null}

      {!isSelf && AMARA_REPLY_THREADS.length > 0 ? (
        <section className="dang-surface bg-neutral-white p-5 sm:p-6">
          <h3 className="font-bold text-neutral-black">Recent replies</h3>
          <div className="mt-4 space-y-4">
            {AMARA_REPLY_THREADS.slice(0, 1).map((thread) => (
              <ProfileReplyThreadView key={thread.id} thread={thread} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3 text-sm">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <Icon className="size-4" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 pt-1">
        <span className="block text-xs text-neutral-placeholder">{label}</span>
        <span className="mt-0.5 block font-medium text-neutral-black">
          {value}
        </span>
      </span>
    </li>
  );
}

function MembershipBadgeCard({ badge }: { badge: ProfileMembershipBadge }) {
  const Icon =
    badge.variant === "growth"
      ? Sparkles
      : badge.variant === "inner_circle"
        ? Heart
        : ShoppingBag;

  return (
    <article
      className={cn(
        "rounded-2xl border border-neutral-border p-4",
        badge.variant === "growth" && "bg-gradient-to-br from-primary-50 to-white",
        badge.variant === "inner_circle" && "bg-gradient-to-br from-amber-50/80 to-white",
        badge.variant === "founding" && "bg-gradient-to-br from-violet-50 to-white"
      )}
    >
      <span
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-xl",
          badge.variant === "growth" && "bg-primary-100 text-primary-600",
          badge.variant === "inner_circle" && "bg-amber-100 text-amber-700",
          badge.variant === "founding" && "bg-violet-100 text-violet-700"
        )}
      >
        <Icon className="size-4" strokeWidth={1.75} />
      </span>
      <p className="mt-3 text-sm font-bold text-neutral-black">{badge.title}</p>
      <p className="mt-1 text-xs text-neutral-secondary">{badge.subtitle}</p>
    </article>
  );
}
