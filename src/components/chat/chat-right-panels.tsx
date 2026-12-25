"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { LogOut, X } from "lucide-react";
import { toast } from "sonner";

import { useChatUi } from "@/components/chat/chat-context";
import { useChatStream } from "@/components/chat/chat-stream-provider";
import { Avatar } from "@/components/ui/avatar";
import { getApiClient } from "@/hooks/use-request";
import { getApiErrorMessage } from "@/lib/api-error";
import { leaveGroupChannel } from "@/lib/chat/channel-header-actions";
import { decodeChannelKey } from "@/lib/chat/channel-route";
import { CIRCLE_RULES, type GroupThread } from "@/lib/chat-data";
import {
  chatGroupInfoModalContent,
  chatGroupInfoModalOverlay,
} from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

export const ChatRightPanels = React.memo(function ChatRightPanels() {
  const { rightPanel, setRightPanel, activeGroupThread: group } = useChatUi();
  const open = Boolean(group) && rightPanel !== "closed";

  const close = () => setRightPanel("closed");

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className={chatGroupInfoModalOverlay} />
        <Dialog.Content className={chatGroupInfoModalContent}>
          <Dialog.Title className="sr-only">
            {rightPanel === "circle-rules" ? "Circle rules" : "Group info"}
          </Dialog.Title>
          {group ? (
            <aside className="flex h-full min-h-0 w-full flex-col overflow-y-auto py-4">
              <div className="flex items-center justify-between px-4">
                <h2 className="text-sm font-bold text-neutral-black">
                  {rightPanel === "circle-rules" ? "Circle rules" : "Group info"}
                </h2>
                <Dialog.Close
                  type="button"
                  className="inline-flex size-8 items-center justify-center rounded-full hover:bg-neutral-surface"
                  aria-label="Close"
                >
                  <X className="size-4" />
                </Dialog.Close>
              </div>

              {rightPanel === "group-info" ? (
                <GroupInfoPanel
                  group={group}
                  onRules={() => setRightPanel("circle-rules")}
                />
              ) : (
                <CircleRulesPanel onBack={() => setRightPanel("group-info")} />
              )}
            </aside>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
});

function GroupInfoPanel({
  group,
  onRules,
}: {
  group: GroupThread;
  onRules: () => void;
}) {
  const router = useRouter();
  const { client, userId } = useChatStream();
  const { setRightPanel, askChatConfirm } = useChatUi();
  const apiRequest = React.useMemo(() => getApiClient(), []);

  const onLeave = () => {
    if (!client || !userId) return;
    const ref = decodeChannelKey(group.id);
    if (!ref) {
      toast.error("Could not leave this group");
      return;
    }
    askChatConfirm(
      "leave-circle",
      async () => {
        try {
          const target = client.channel(ref.type, ref.id);
          await target.watch();
          await leaveGroupChannel(target, userId, apiRequest);
          setRightPanel("closed");
          toast.success("Left circle");
          router.push("/circles");
        } catch (err) {
          toast.error(getApiErrorMessage(err, "Could not leave circle"));
          throw err;
        }
      },
      { groupName: group.name },
    );
  };

  return (
    <>
      <div className="mt-4 px-4 text-center">
        <div className="mx-auto flex -space-x-2 justify-center">
          <Avatar initials="IC" color="#817CE6" size="lg" className="ring-2 ring-white" />
          <Avatar initials="A" color="#E8B4B8" size="lg" className="ring-2 ring-white" />
          <Avatar initials="Y" color="#9FD4C4" size="lg" className="ring-2 ring-white" />
        </div>
        <p className="mt-3 text-base font-bold text-neutral-black">{group.name}</p>
        {group.tagline ? (
          <p className="mt-1 text-xs text-neutral-secondary">{group.tagline}</p>
        ) : null}
      </div>

      <div className="mt-5 px-4">
        <div className="rounded-2xl bg-neutral-white p-4 ring-1 ring-neutral-border">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold">Circle rules</p>
            <span className="text-xs font-semibold text-emerald-600">Agreed ✓</span>
          </div>
          <ol className="mt-3 space-y-2.5 text-xs text-neutral-dark">
            {CIRCLE_RULES.slice(0, 4).map((rule, i) => (
              <li key={rule} className="flex gap-2">
                <span className="shrink-0 font-bold text-primary-500">{i + 1}.</span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
          <RuleBadge label="Slow mode" value="1 message every 30 sec" tone="amber" />
          <RuleBadge label="Links" value="Not allowed" tone="rose" />
          <RuleBadge label="Photos, videos & docs" value="Allowed" tone="emerald" />
          <RuleBadge label="Voice notes" value="Allowed" tone="emerald" />
          <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800">
            ✓ You&apos;re in good standing · 0 of 3 strikes
          </p>
          <button
            type="button"
            onClick={onRules}
            className="mt-3 w-full text-center text-xs font-semibold text-primary-600"
          >
            View circle rules →
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onLeave}
        className="mx-4 mt-5 flex w-[calc(100%-2rem)] items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 py-3 text-sm font-bold text-rose-700"
      >
        <LogOut className="size-4" />
        Leave circle
      </button>

      <Link
        href={`/circles/${group.id}/info`}
        className="mx-4 mt-3 block text-center text-xs font-semibold text-primary-600"
        onClick={() => setRightPanel("closed")}
      >
        Open full group info →
      </Link>
    </>
  );
}

function CircleRulesPanel({ onBack }: { onBack: () => void }) {
  return (
    <div className="mt-4 px-4">
      <p className="text-xs text-neutral-secondary">
        {CIRCLE_RULES.length} rules · Agreed ✓
      </p>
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
      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", colors[tone])}>
        {value}
      </span>
    </div>
  );
}