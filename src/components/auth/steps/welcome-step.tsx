"use client";

import { ChevronRight } from "lucide-react";
import { useAuthSession } from "@/app/signin/request";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { membershipPlanBadge } from "@/lib/auth/membership-plans";
import { sessionMemberDisplay } from "@/lib/users/session-display";
import { AuthPanel } from "../auth-chrome";
import type { AuthData } from "../types";

type WelcomeStepProps = {
  data: AuthData;
  onSkip: () => void;
  onContinue: () => void;
};

const ACTIONS = [
  {
    title: "Join first Space",
    description: "Pick a topic and say hello",
    emoji: "👯",
    iconBg: "bg-[#E6F5EC]",
    recommended: true,
  },
  {
    title: "Find friends near you",
    description: "See who shares your city and more",
    emoji: "📍",
    iconBg: "bg-[#FFF0EC]",
    recommended: false,
  },
] as const;

export function WelcomeStep({ data, onSkip, onContinue }: WelcomeStepProps) {
  const { data: user } = useAuthSession();
  const session = sessionMemberDisplay(user);

  const firstName =
    user?.profile?.firstName?.trim()
    || data.firstName.trim()
    || session.name.split(/\s+/)[0]
    || "sister";

  const displayName = firstName;
  const initial = session.initial || displayName.charAt(0).toUpperCase();
  const avatarUrl = session.avatarUrl;
  const memberBadge = membershipPlanBadge(data.selectedPlan);

  return (
    <AuthPanel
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
      <div className="space-y-8 text-center">
        <div className="space-y-4">
          <p className="text-xl" aria-hidden="true">
            ✨ 💜 🎉 ✨
          </p>

          <div className="relative mx-auto size-[100px]">
            {avatarUrl ? (
              <Avatar
                initials={initial}
                src={avatarUrl}
                size="xl"
                className="size-[100px] border-4 border-[#FAFAF7] text-3xl"
              />
            ) : (
              <>
                <div
                  className="size-[100px] rounded-full border-2 border-[#6660E033] bg-primary-50/40"
                  aria-hidden="true"
                />
                <div className="absolute left-[6px] top-[6px] flex size-[88px] items-center justify-center rounded-full border-4 border-[#FAFAF7] bg-secondary-200 text-3xl font-bold text-neutral-white">
                  {initial}
                </div>
              </>
            )}
            <span className="absolute bottom-1 right-1 flex size-6 items-center justify-center rounded-full bg-success text-xs text-white">
              ✓
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-h1 text-neutral-black">
              <span className="decoration-primary-500 decoration-2 underline-offset-4">
                welcome,
              </span>{" "}
              <span className="text-primary-500">{displayName}</span>
            </h1>
            <p className="text-body text-neutral-secondary">
              You are officially in. Your sisters are waiting, <br />
              and your first prayer is already live.
            </p>
          </div>

          <span className="inline-flex rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-600">
            ✨ {memberBadge}
          </span>
        </div>

        <div className="space-y-3 text-left">
          <p className="text-overline font-semibold text-neutral-placeholder">
            Start with one of these
          </p>

          {ACTIONS.map((action) => (
            <button
              key={action.title}
              type="button"
              className="flex w-full items-center gap-3 rounded-2xl border border-neutral-border bg-neutral-white p-4 text-left hover:bg-neutral-surface"
            >
              <span
                className={`flex size-12 shrink-0 items-center justify-center rounded-[12px] text-xl ${action.iconBg}`}
                aria-hidden="true"
              >
                {action.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2 font-bold text-neutral-black">
                  {action.title}
                  {action.recommended ? (
                    <span className="rounded-full bg-success-bg px-2 py-0.5 text-xs font-medium text-success">
                      Recommended
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block text-sm text-neutral-secondary">
                  {action.description}
                </span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-neutral-placeholder" />
            </button>
          ))}
        </div>

        <Button className="w-full" onClick={onContinue}>
          Continue to home
        </Button>
      </div>
    </AuthPanel>
  );
}