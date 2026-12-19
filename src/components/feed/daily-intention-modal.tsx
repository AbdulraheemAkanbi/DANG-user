"use client";

import * as React from "react";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { INTENTIONS } from "@/lib/dummy-data";
import { cn } from "@/lib/utils";

type DailyIntentionModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: (intentionId: string) => void | Promise<void>;
  onSkip?: () => void | Promise<void>;
  isSubmitting?: boolean;
  requireSelection?: boolean;
  initialSelected?: string | null;
};

export function DailyIntentionModal({
  open,
  onOpenChange,
  onSaved,
  onSkip,
  isSubmitting,
  requireSelection = false,
  initialSelected = null,
}: DailyIntentionModalProps) {
  const [selected, setSelected] = React.useState<string | null>(initialSelected);

  React.useEffect(() => {
    if (open) setSelected(initialSelected);
  }, [open, initialSelected]);

  const handleSave = React.useCallback(async () => {
    if (!selected || isSubmitting) return;
    try {
      await onSaved?.(selected);
    } catch {
      /* parent shows toast; keep modal open */
    }
  }, [isSubmitting, onSaved, selected]);

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (!next && isSubmitting) return;
      onOpenChange(next);
    },
    [isSubmitting, onOpenChange],
  );

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title="Set your daily intention"
      description="Pick one focus for today. We’ll gently surface related spaces and sisters."
      size="md"
    >
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {INTENTIONS.map((item) => {
          const active = selected === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item.id)}
              className={cn(
                "relative flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition-colors",
                active
                  ? "border-primary-500 bg-primary-50"
                  : "border-neutral-border bg-neutral-white hover:bg-neutral-surface"
              )}
            >
              {active ? (
                <span className="absolute right-2 top-2 inline-flex size-5 items-center justify-center rounded-full bg-primary-500 text-white">
                  <Check className="size-3" strokeWidth={3} />
                </span>
              ) : null}
              <span className="text-xl" aria-hidden>
                {item.emoji}
              </span>
              <span className="text-sm font-semibold text-neutral-black">
                {item.title}
              </span>
              <span className="text-xs text-neutral-placeholder">
                {item.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-end gap-2">
        <Button
          variant="ghost"
          size="sm"
          disabled={isSubmitting}
          onClick={() => {
            void (async () => {
              try {
                if (onSkip) await onSkip();
                else onOpenChange(false);
              } catch {
                /* keep open */
              }
            })();
          }}
        >
          {requireSelection ? "Skip intention" : "Skip for now"}
        </Button>
        <Button
          variant="brand"
          size="sm"
          disabled={!selected || isSubmitting}
          onClick={() => void handleSave()}
        >
          {isSubmitting ? "Saving…" : "Set intention"}
        </Button>
      </div>
    </Modal>
  );
}
