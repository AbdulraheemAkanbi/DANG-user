"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { PersonalThread } from "@/lib/chat-data";
import { cn } from "@/lib/utils";

export function ContactInfoView({ thread }: { thread: PersonalThread }) {
  return (
    <div className="min-h-full bg-neutral-background pb-12">
      <SubHeader
        backHref={`/chat/${thread.id}`}
        title="Contact info"
        subtitle="Profile, shared media and privacy for this chat."
      />
      <div className="mx-auto mt-6 max-w-2xl rounded-2xl bg-neutral-white p-6 text-center ring-1 ring-neutral-border">
        <Avatar initials={thread.initials} color={thread.color} size="xl" />
        <h2 className="mt-4 text-xl font-bold">{thread.name}</h2>
        <p className="text-sm text-neutral-secondary">
          About · Officially wealthy women. 💰
        </p>
        <ActionRow />
      </div>
      <MediaList className="mx-auto mt-6 max-w-2xl" />
    </div>
  );
}

export function GroupInfoPageView({ circleId }: { circleId: string }) {
  return (
    <div className="min-h-full bg-neutral-background pb-12">
      <SubHeader
        backHref={`/circles/${circleId}`}
        title="Group info"
        subtitle="Manage Inner Circle — media, settings and members."
      />
      <div className="mx-auto mt-6 max-w-3xl overflow-hidden rounded-2xl bg-neutral-white ring-1 ring-neutral-border">
        <div className="h-32 bg-gradient-to-r from-primary-500 to-pink-400" />
        <div className="p-6">
          <h2 className="text-xl font-bold">Inner Circle</h2>
          <p className="text-sm text-neutral-secondary">
            Officially wealthy women. 💰 Created by Ifedayo Agoro.
          </p>
          <Button variant="brand" className="mt-4 rounded-full">
            Invite members
          </Button>
          <MediaList className="mt-6" />
        </div>
      </div>
    </div>
  );
}

export function SharedMediaView({ circleId }: { circleId: string }) {
  const tabs = ["Gallery · 128", "Docs · 24", "Links · 56", "Events · 6"];
  return (
    <div className="min-h-full bg-neutral-background pb-12">
      <SubHeader
        backHref={`/circles/${circleId}`}
        title="Shared media"
        subtitle="Photos, videos, docs and links shared in Inner Circle."
      />
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t, i) => (
          <button
            key={t}
            type="button"
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold",
              i === 0 ? "bg-primary-500 text-white" : "bg-neutral-white ring-1 ring-neutral-border"
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <p className="mt-6 text-sm font-bold text-neutral-secondary">This week</p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="aspect-square rounded-xl bg-neutral-surface"
          />
        ))}
      </div>
    </div>
  );
}

export function CreateGroupStepOne() {
  return (
    <div className="min-h-full bg-neutral-background pb-12">
      <SubHeader
        backHref="/circles"
        title="Create a Group"
        subtitle="Bring your people together in a private space."
      />
      <Stepper step={1} />
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <form className="space-y-4">
          <Field label="Group name *" defaultValue="Founders Lounge" />
          <label className="block text-sm font-bold">
            Description
            <textarea
              className="mt-2 w-full rounded-2xl border border-neutral-border p-3 text-sm"
              rows={3}
              defaultValue="A safe space for women building businesses to share wins, losses and lessons."
            />
          </label>
          <PrivacyCards />
          <div className="flex gap-2 pt-4">
            <Button variant="outline" className="rounded-full" asChild>
              <Link href="/circles">Cancel</Link>
            </Button>
            <Button variant="brand" className="rounded-full" asChild>
              <Link href="/circles/new/members">Next: Add members</Link>
            </Button>
          </div>
        </form>
        <PreviewCard />
      </div>
    </div>
  );
}

export function CreateGroupStepTwo() {
  return (
    <div className="min-h-full bg-neutral-background pb-12">
      <SubHeader
        backHref="/circles/new"
        title="Create a Group"
        subtitle="Bring your people together in a private space."
      />
      <Stepper step={2} />
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <input
            placeholder="Search members by name or @username"
            className="h-12 w-full rounded-full border border-neutral-border px-4 text-sm"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {["Ifedayo", "Aisha", "Fereedah"].map((n) => (
              <span
                key={n}
                className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-3 py-1 text-sm font-semibold text-primary-700"
              >
                {n} ×
              </span>
            ))}
          </div>
          <MemberPickList />
        </div>
        <PreviewCard />
      </div>
    </div>
  );
}

function SubHeader({
  backHref,
  title,
  subtitle,
}: {
  backHref: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-3 pt-4">
      <Link
        href={backHref}
        className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border bg-neutral-white"
      >
        <ArrowLeft className="size-5" />
      </Link>
      <div>
        <h1 className="text-xl font-bold">{title}</h1>
        <p className="text-sm text-neutral-secondary">{subtitle}</p>
      </div>
    </div>
  );
}

function ActionRow() {
  const actions = ["Profile", "Search", "Mute", "Call history", "Video call"];
  return (
    <div className="mt-6 grid grid-cols-5 gap-2">
      {actions.map((a) => (
        <button
          key={a}
          type="button"
          className="rounded-2xl bg-primary-50 py-3 text-[10px] font-bold text-primary-700"
        >
          {a}
        </button>
      ))}
    </div>
  );
}

function MediaList({ className }: { className?: string }) {
  const rows = [
    { label: "Gallery", meta: "42 images", tone: "bg-primary-50" },
    { label: "Docs", meta: "8 documents", tone: "bg-orange-50" },
    { label: "Links", meta: "15 links", tone: "bg-sky-50" },
  ];
  return (
    <section className={cn("rounded-2xl bg-neutral-white ring-1 ring-neutral-border", className)}>
      <p className="border-b border-neutral-border px-4 py-3 text-xs font-bold uppercase text-neutral-secondary">
        Media
      </p>
      {rows.map((r) => (
        <button
          key={r.label}
          type="button"
          className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-neutral-surface"
        >
          <span className={cn("flex size-10 items-center justify-center rounded-xl", r.tone)}>
            •
          </span>
          <span className="flex-1">
            <span className="block font-bold">{r.label}</span>
            <span className="text-xs text-neutral-secondary">{r.meta}</span>
          </span>
          <ChevronRight className="size-4 text-neutral-placeholder" />
        </button>
      ))}
    </section>
  );
}

function Stepper({ step }: { step: 1 | 2 }) {
  return (
    <div className="mt-6 flex items-center gap-4">
      <Step n={1} label="Group details" done={step > 1} active={step === 1} />
      <span className="h-px flex-1 bg-neutral-border" />
      <Step n={2} label="Add members" active={step === 2} />
    </div>
  );
}

function Step({
  n,
  label,
  active,
  done,
}: {
  n: number;
  label: string;
  active?: boolean;
  done?: boolean;
}) {
  return (
    <span className="flex items-center gap-2 text-sm">
      <span
        className={cn(
          "flex size-8 items-center justify-center rounded-full font-bold",
          active || done
            ? "bg-primary-500 text-white"
            : "bg-neutral-surface text-neutral-secondary"
        )}
      >
        {done ? "✓" : n}
      </span>
      <span className={active ? "font-bold" : "text-neutral-secondary"}>
        {label}
      </span>
    </span>
  );
}

function Field({ label, defaultValue }: { label: string; defaultValue?: string }) {
  return (
    <label className="block text-sm font-bold">
      {label}
      <input
        defaultValue={defaultValue}
        className="mt-2 h-12 w-full rounded-2xl border border-neutral-border px-4 text-sm font-normal"
      />
    </label>
  );
}

function PrivacyCards() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-2xl border-2 border-primary-500 bg-primary-50/30 p-4">
        <p className="font-bold">🔒 Private</p>
        <p className="mt-1 text-xs text-neutral-secondary">
          Members join by invite or approval
        </p>
      </div>
      <div className="rounded-2xl border border-neutral-border p-4 opacity-80">
        <p className="font-bold">🌐 Public</p>
        <p className="mt-1 text-xs text-neutral-secondary">
          Anyone on Dang can find and join
        </p>
      </div>
    </div>
  );
}

function PreviewCard() {
  return (
    <div>
      <p className="text-xs font-bold uppercase text-neutral-secondary">Preview</p>
      <div className="mt-2 overflow-hidden rounded-2xl bg-neutral-white ring-1 ring-neutral-border">
        <div className="h-24 bg-gradient-to-r from-primary-500 to-pink-400" />
        <div className="p-4">
          <p className="font-bold">
            Founders Lounge{" "}
            <span className="rounded bg-orange-100 px-1.5 text-xs text-orange-700">
              Private
            </span>
          </p>
          <p className="mt-2 text-sm text-neutral-secondary">
            A safe space for women building businesses to share wins, losses and
            lessons.
          </p>
        </div>
      </div>
    </div>
  );
}

function MemberPickList() {
  const members = [
    { name: "Ifedayo Agoro", handle: "@ife", selected: true },
    { name: "Aisha Aminu", handle: "@aisha", selected: true },
    { name: "Vivian Ademola", handle: "@vivian", selected: false },
  ];
  return (
    <ul className="mt-4 space-y-1">
      {members.map((m) => (
        <li
          key={m.handle}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2",
            m.selected && "bg-primary-50"
          )}
        >
          <Avatar initials={m.name[0]} color="#817CE6" size="sm" />
          <span className="flex-1">
            <span className="block text-sm font-bold">{m.name}</span>
            <span className="text-xs text-neutral-secondary">{m.handle}</span>
          </span>
          <input type="checkbox" defaultChecked={m.selected} readOnly />
        </li>
      ))}
    </ul>
  );
}