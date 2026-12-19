"use client";

import * as React from "react";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { SpaceDetail } from "@/lib/spaces-data";

type SpaceRulesModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  space: SpaceDetail;
  onAgree: () => void;
  agreeing?: boolean;
};

const BENEFITS = [
  "Participate in discussions",
  "Create posts and reply to members",
  "Receive updates from this Space",
] as const;

export const SpaceRulesModal = React.memo(function SpaceRulesModal({
  open,
  onOpenChange,
  space,
  onAgree,
  agreeing = false,
}: SpaceRulesModalProps) {
  const handleAgree = React.useCallback(() => {
    void onAgree();
  }, [onAgree]);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={`Review and agree to the rules for ${space.name}`}
      size="lg"
      className="max-w-xl"
    >
      <div className="flex items-center gap-2 text-sm text-neutral-secondary">
        <span className="size-2 rounded-full bg-primary-500" />
        {space.category}
      </div>
      <p className="mt-3 text-sm text-neutral-secondary">{space.tagline}</p>

      <div className="mt-4 rounded-xl border border-primary-100 bg-primary-50/50 p-4">
        <p className="text-sm font-semibold text-neutral-black">
          By joining you&apos;ll be able to:
        </p>
        <ul className="mt-2 space-y-2">
          {BENEFITS.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 text-sm text-neutral-dark"
            >
              <Check className="size-4 shrink-0 text-primary-500" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <h3 className="mt-4 text-sm font-bold text-neutral-black">
        Space Guidelines
      </h3>
      <ol className="mt-2 space-y-2">
        {space.guidelines.map((rule, i) => (
          <li
            key={rule}
            className="flex gap-2 text-sm text-neutral-secondary"
          >
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-500 text-[10px] font-bold text-white">
              {i + 1}
            </span>
            {rule}
          </li>
        ))}
      </ol>

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button variant="brand" onClick={handleAgree} disabled={agreeing}>
          {agreeing ? "Joining…" : "Agree & Join"}
        </Button>
      </div>
    </Modal>
  );
});