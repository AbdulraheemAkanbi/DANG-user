"use client";

import * as React from "react";
import { ShieldCheck } from "lucide-react";

import { useChatUi } from "@/components/chat/chat-context";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { CIRCLE_RULES } from "@/lib/chat-data";
import { cn } from "@/lib/utils";

export const ChatModals = React.memo(function ChatModals() {
  const {
    welcomeOpen,
    setWelcomeOpen,
    warningOpen,
    setWarningOpen,
  } = useChatUi();

  return (
    <>
      <Modal
        open={welcomeOpen}
        onOpenChange={setWelcomeOpen}
        size="lg"
        className="max-w-lg"
        title=""
      >
        <div className="text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-100 text-primary-600">
            <ShieldCheck className="size-7" />
          </span>
          <h2 className="mt-4 text-xl font-bold">Welcome to Innercircle</h2>
          <p className="text-sm text-neutral-secondary">
            Hosted by Ifedayo Agoro · 187 members · Private
          </p>
        </div>
        <p className="mt-4 text-xs font-bold uppercase text-neutral-secondary">
          Circle guidelines
        </p>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-neutral-dark">
          {CIRCLE_RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
        <div className="mt-4 space-y-2">
          <PermRow label="Slow mode" value="1 message every 30 sec" tone="amber" />
          <PermRow label="Links" value="Not allowed" tone="rose" />
          <PermRow label="Photos, videos & docs" value="Allowed" tone="emerald" />
          <PermRow label="Voice notes" value="Allowed" tone="emerald" />
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" defaultChecked className="size-4 rounded border-primary-500" />
          I&apos;ve read and agree to the circle rules
        </label>
        <div className="mt-5 flex gap-2">
          <Button
            variant="outline"
            className="flex-1 rounded-full"
            onClick={() => setWelcomeOpen(false)}
          >
            Not now
          </Button>
          <Button
            variant="brand"
            className="flex-1 rounded-full"
            onClick={() => setWelcomeOpen(false)}
          >
            Continue
          </Button>
        </div>
      </Modal>

      <Modal
        open={warningOpen}
        onOpenChange={setWarningOpen}
        title="You've received a warning"
        description="A message you sent in Inner Circle broke a circle rule, so it was hidden."
      >
        <div className="rounded-xl bg-neutral-surface p-4 text-sm">
          <p className="font-bold">No spam, self-promotion or unsolicited DMs.</p>
          <p className="mt-2 text-neutral-secondary">
            Your message: &quot;DM me for promo — 50% off this week only!&quot;
          </p>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-sm font-bold">
            <span>Strikes</span>
            <span className="text-amber-700">1 of 3 · resets in 30 days</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-border">
            <div className="h-full w-1/3 rounded-full bg-amber-500" />
          </div>
        </div>
        <p className="mt-3 text-xs text-neutral-secondary">
          Next time: you&apos;ll be muted for 24 hours. Promos are welcome in Dang
          Lifestyle.
        </p>
        <div className="mt-5 flex gap-2">
          <Button variant="outline" className="flex-1 rounded-full">
            View circle rules
          </Button>
          <Button
            variant="brand"
            className="flex-1 rounded-full"
            onClick={() => setWarningOpen(false)}
          >
            I understand
          </Button>
        </div>
      </Modal>
    </>
  );
});

function PermRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "amber" | "rose" | "emerald";
}) {
  const colors = {
    amber: "text-amber-700",
    rose: "text-rose-700",
    emerald: "text-emerald-700",
  };
  return (
    <section className="flex justify-between text-sm">
      <span>{label}</span>
      <span className={cn("font-semibold", colors[tone])}>{value}</span>
    </section>
  );
}