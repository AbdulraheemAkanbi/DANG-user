"use client";

import * as React from "react";
import Link from "next/link";
import { LogOut, X } from "lucide-react";

import { useChatUi } from "@/components/chat/chat-context";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CIRCLE_RULES, type GroupThread } from "@/lib/chat-data";
import { cn } from "@/lib/utils";

export const ChatRightPanels = React.memo(function ChatRightPanels({
  group,
}: {
  group?: GroupThread;
}) {
  const { rightPanel, setRightPanel } = useChatUi();

  if (!group || rightPanel === "closed") return null;

  return (
    <aside className="hidden h-full w-[300px] shrink-0 flex-col overflow-y-auto border-l border-neutral-border bg-neutral-background py-4 xl:flex xl:w-[340px]">
      <div className="flex items-center justify-between px-4">
        <h2 className="text-sm font-bold">
          {rightPanel === "circle-rules" ? "Circle rules" : "Group info"}
        </h2>
        <button
          type="button"
          onClick={() => setRightPanel("closed")}
          className="inline-flex size-8 items-center justify-center rounded-full hover:bg-neutral-surface"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>
      </div>

      {rightPanel === "group-info" ? (
        <GroupInfoPanel group={group} onRules={() => setRightPanel("circle-rules")} />
      ) : (
        <CircleRulesPanel onBack={() => setRightPanel("group-info")} />
      )}
    </aside>
  );
});

const GroupInfoPanel = React.memo(function GroupInfoPanel({
  group,
  onRules,
}: {
  group: GroupThread;
  onRules: () => void;
}) {
  return (
  <>
      <div className="mt-4 px-4 text-center">
        <div className="mx-auto flex -space-x-2 justify-center">
          <Avatar initials="I" color="#817CE6" size="lg" />
          <Avatar initials="A" color="#E8B4B8" size="lg" className="ring-2 ring-white" />
        </div>
        <p className="mt-3 font-bold">{group.name}</p>
        <p className="text-xs text-neutral-secondary">{group.tagline}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <StatBox label="Members" value="778" />
          <StatBox label="Online" value="243" />
        </div>
      </div>
      <div className="mt-4 px-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold">Shared media</span>
          <Link
            href={`/circles/${group.id}/media`}
            className="text-xs font-semibold text-primary-500"
          >
            See all
          </Link>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="aspect-square rounded-lg bg-neutral-surface"
            />
          ))}
        </div>
      </div>
      <div className="mt-4 px-4">
        <p className="text-sm font-bold">Members</p>
        <ul className="mt-2 space-y-2">
          {[
            { name: "Ifedayo Agoro", role: "Admin" },
            { name: "Amy Johnson (You)", role: "Building in Community" },
          ].map((m) => (
            <li key={m.name} className="flex items-center gap-2">
              <Avatar initials={m.name[0]} color="#817CE6" size="sm" />
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-bold truncate">{m.name}</p>
                <p className="text-xs text-neutral-secondary">{m.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <Button
        variant="outline"
        className="mx-4 mt-4 rounded-full border-rose-200 text-rose-600"
      >
        <LogOut className="size-4" />
        Leave circle
      </Button>
      <button
        type="button"
        onClick={onRules}
        className="mx-4 mt-3 text-center text-xs font-semibold text-primary-500"
      >
        View circle rules →
      </button>
  </>
  );
});

const CircleRulesPanel = React.memo(function CircleRulesPanel({
  onBack,
}: {
  onBack: () => void;
}) {
  return (
    <div className="mt-4 px-4">
      <p className="text-xs text-neutral-secondary">{CIRCLE_RULES.length} rules · Agreed ✓</p>
      <ol className="mt-3 space-y-3 text-sm text-neutral-dark">
        {CIRCLE_RULES.map((rule, i) => (
          <li key={rule} className="flex gap-2">
            <span className="font-bold text-primary-500">{i + 1}.</span>
            {rule}
          </li>
        ))}
      </ol>
      <RuleBadge label="Slow mode" value="1 message every 30 sec" tone="amber" />
      <RuleBadge label="Links" value="Not allowed" tone="rose" />
      <RuleBadge label="Photos, videos & docs" value="Allowed" tone="emerald" />
      <RuleBadge label="Voice notes" value="Allowed" tone="emerald" />
      <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
        You&apos;re in good standing · 0 of 3 strikes
      </p>
      <button
        type="button"
        onClick={onBack}
        className="mt-4 text-xs font-semibold text-primary-500"
      >
        ← Back to group info
      </button>
    </div>
  );
});

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-neutral-white p-3 ring-1 ring-neutral-border">
      <p className="text-lg font-bold">{value}</p>
      <p className="text-xs text-neutral-secondary">{label}</p>
    </div>
  );
}

function RuleBadge({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "amber" | "rose" | "emerald";
}) {
  const colors = {
    amber: "text-amber-700 bg-amber-50",
    rose: "text-rose-700 bg-rose-50",
    emerald: "text-emerald-700 bg-emerald-50",
  };
  return (
    <div className="mt-2 flex items-center justify-between rounded-xl bg-neutral-white px-3 py-2 ring-1 ring-neutral-border">
      <span className="text-sm font-medium">{label}</span>
      <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", colors[tone])}>
        {value}
      </span>
    </div>
  );
}