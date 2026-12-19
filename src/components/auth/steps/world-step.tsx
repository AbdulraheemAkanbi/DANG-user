"use client";

import { useProfileInterestsQuery } from "@/app/(app)/profile/api-requests/users/profile";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { AuthBackButton, AuthPanel, AuthProgress } from "../auth-chrome";
import type { AuthData } from "../types";

const MAX_INTERESTS = 20;

type WorldStepProps = {
  data: AuthData;
  onChange: (patch: Partial<AuthData>) => void;
  onBack: () => void;
  onContinue: () => void;
  onSkip: () => void;
};

export function WorldStep({
  data,
  onChange,
  onBack,
  onContinue,
  onSkip,
}: WorldStepProps) {
  const interestsQuery = useProfileInterestsQuery();
  const options = interestsQuery.data ?? [];

  function toggleInterest(interest: string) {
    const selected = data.interests;
    if (selected.includes(interest)) {
      onChange({ interests: selected.filter((i) => i !== interest) });
      return;
    }
    if (selected.length >= MAX_INTERESTS) return;
    onChange({ interests: [...selected, interest] });
  }

  const canContinue = data.interests.length > 0;

  return (
    <AuthPanel
      topLeft={<AuthBackButton onClick={onBack} />}
      topRight={
        <button
          type="button"
          onClick={onSkip}
          className="text-sm font-bold text-primary-500 hover:text-primary-600"
        >
          Skip
        </button>
      }
    >
      <div className="space-y-8">
        <AuthProgress step="world" />

        <div className="space-y-3 text-left">
          <div className="text-3xl" aria-hidden="true">
            ✨
          </div>
          <h1 className="text-h2 text-neutral-black">What are you into?</h1>
          <p className="text-body text-neutral-secondary">
            Pick everything that fits — same options as Sisters Near You. Choose
            at least one (up to {MAX_INTERESTS}).
          </p>
        </div>

        {interestsQuery.isPending ? (
          <div className="flex flex-wrap gap-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-[50px] w-28 animate-pulse rounded-xl bg-neutral-surface"
              />
            ))}
          </div>
        ) : interestsQuery.isError ? (
          <div className="space-y-3">
            <p className="text-sm text-error">
              {getApiErrorMessage(
                interestsQuery.error,
                "Could not load interests.",
              )}
            </p>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => void interestsQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : options.length === 0 ? (
          <p className="text-sm text-neutral-secondary">
            No interests available right now. You can skip and update later in
            settings.
          </p>
        ) : (
          <div className="flex flex-wrap justify-start gap-3">
            {options.map((interest) => {
              const selected = data.interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={cn(
                    "inline-flex h-[50px] shrink-0 items-center justify-center rounded-[12px] border px-5 py-[14px] text-sm font-medium transition-colors",
                    selected
                      ? "border-primary-500 bg-primary-50 text-primary-700"
                      : "border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface",
                  )}
                >
                  {interest}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex justify-end pt-2">
          <Button
            variant="pill"
            disabled={!canContinue || interestsQuery.isPending}
            onClick={onContinue}
          >
            → Continue
          </Button>
        </div>
      </div>
    </AuthPanel>
  );
}