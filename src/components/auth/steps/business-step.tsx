import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AuthBackButton, AuthPanel, AuthProgress } from "../auth-chrome";
import type { AuthData } from "../types";

type BusinessStepProps = {
  data: AuthData;
  onChange: (patch: Partial<AuthData>) => void;
  onBack: () => void;
  onContinue: () => void;
};

const OPTIONS = [
  {
    value: true,
    title: "Yes, I run a business",
    description: "You get a business card and show up in the community directory.",
    emoji: "🏪",
  },
  {
    value: false,
    title: "Not right now",
    description: "You can switch this on any time from your profile.",
    emoji: "🌿",
  },
] as const;

export function BusinessStep({
  data,
  onChange,
  onBack,
  onContinue,
}: BusinessStepProps) {
  return (
    <AuthPanel topLeft={<AuthBackButton onClick={onBack} />}>
      <div className="space-y-8">
        <AuthProgress step="business" />

        <div className="space-y-3 text-left">
          <div className="text-3xl" aria-hidden="true">
            🪧
          </div>
          <h1 className="text-h2 text-neutral-black">
            Do you run a business?
          </h1>
          <p className="text-body text-neutral-secondary">
            If you do, we will set you up with a DANG business card your sisters
            can save and share.
          </p>
        </div>

        <div className="space-y-3">
          {OPTIONS.map((option) => {
            const selected = data.runsBusiness === option.value;
            return (
              <button
                key={option.title}
                type="button"
                onClick={() => onChange({ runsBusiness: option.value })}
                className={cn(
                  "flex w-full items-center gap-[15px] rounded-[18px] border-[1.6px] p-[18px] text-left transition-colors",
                  selected
                    ? "border-[#6660E0] bg-[#F1F0FE]"
                    : "border-neutral-border bg-neutral-white hover:bg-neutral-surface"
                )}
              >
                <span
                  className={cn(
                    "flex size-12 shrink-0 items-center justify-center rounded-[12px] text-2xl",
                    selected ? "bg-neutral-white" : "bg-neutral-surface"
                  )}
                  aria-hidden="true"
                >
                  {option.emoji}
                </span>
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="block font-bold text-neutral-black">
                    {option.title}
                  </span>
                  <span className="block text-body-sm text-neutral-secondary">
                    {option.description}
                  </span>
                </span>
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                    selected
                      ? "border-[#6660E0] bg-[#6660E0]"
                      : "border-neutral-muted bg-transparent"
                  )}
                  aria-hidden="true"
                >
                  {selected ? (
                    <span className="size-2 rounded-full bg-neutral-white" />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>

        <p className="flex items-center gap-2 text-sm text-neutral-placeholder">
          <Pencil className="size-3.5" />
          You can change this later in your profile.
        </p>

        <div className="flex justify-end">
          <Button
            variant="pill"
            disabled={data.runsBusiness === null}
            onClick={onContinue}
          >
            → Continue
          </Button>
        </div>
      </div>
    </AuthPanel>
  );
}
