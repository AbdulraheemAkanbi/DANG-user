"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getCookie } from "cookies-next";

import { useUpdateProfileMutation } from "@/app/(app)/profile/api-requests/users/profile";
import {
  useAdvanceOnboardingMutation,
  useOnboardingStatusQuery,
} from "@/app/onboarding/api-requests";
import { useCompleteOnboardingMutation } from "@/app/signup/request";
import { useAuthSession } from "@/app/signin/request";
import { AUTH_ACCESS_COOKIE } from "@/lib/auth/cookies";
import type { NormalizedOnboardingStatus } from "@/lib/auth/onboarding-api";
import { navigateForUser } from "@/lib/auth/navigate-after-auth";
import {
  onboardingResumeStep,
  userNeedsOnboarding,
  type OnboardingResumeStep,
} from "@/lib/auth/post-auth";
import { authDataFromUser } from "@/lib/auth/user-to-auth-data";
import { handleApiError } from "@/lib/api-error";
import { apiHandle } from "@/lib/users/handle";
import { AuthShell } from "./auth-shell";
import { AuthSlider } from "./auth-slider";
import { BusinessStep } from "./steps/business-step";
import { HandleStep } from "./steps/handle-step";
import { PlansStep } from "./steps/plans-step";
import { WelcomeStep } from "./steps/welcome-step";
import { WorldStep } from "./steps/world-step";
import type { MembershipPlanId } from "@/lib/auth/membership-plans";
import type { AuthData } from "./types";
import { useStepper } from "./use-stepper";

type FlowStep = OnboardingResumeStep | "plans" | "welcome";

function parseStepParam(value: string | null): OnboardingResumeStep | null {
  if (value === "handle" || value === "world" || value === "business") {
    return value;
  }
  return null;
}

function flowStepFromStatus(
  status: NormalizedOnboardingStatus | undefined,
  user: ReturnType<typeof useAuthSession>["data"],
): FlowStep {
  if (status?.completed) return "welcome";
  if (status?.uiStep === "welcome") return "welcome";
  if (status?.uiStep) return status.uiStep;
  if (user) return onboardingResumeStep(user);
  return "handle";
}

export function OnboardingResumeFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const paramStep = parseStepParam(searchParams.get("step"));
  const { data: user, isPending, refetch: refetchSession } = useAuthSession();
  const onboardingStatus = useOnboardingStatusQuery();
  const advanceOnboarding = useAdvanceOnboardingMutation();
  const updateProfile = useUpdateProfileMutation();
  const completeOnboarding = useCompleteOnboardingMutation();
  const [stepBusy, setStepBusy] = React.useState(false);

  const resumeAt = user
    ? (paramStep ?? flowStepFromStatus(onboardingStatus.data, user))
    : "handle";

  const { step, goTo, goBack, setStep } = useStepper<FlowStep>(resumeAt);
  const [data, setData] = React.useState<AuthData | null>(null);

  React.useEffect(() => {
    if (user) {
      setData(authDataFromUser(user));
    }
  }, [user]);

  React.useEffect(() => {
    if (!user || paramStep) return;
    if (onboardingStatus.data) {
      setStep(flowStepFromStatus(onboardingStatus.data, user));
      return;
    }
    setStep(onboardingResumeStep(user));
  }, [user, paramStep, onboardingStatus.data, setStep]);

  React.useEffect(() => {
    if (!user || isPending || onboardingStatus.isPending) return;
    if (onboardingStatus.data?.completed) {
      navigateForUser(router, user, nextPath);
      return;
    }
    if (!userNeedsOnboarding(user) && onboardingStatus.data?.uiStep === null) {
      navigateForUser(router, user, nextPath);
    }
  }, [
    user,
    isPending,
    onboardingStatus.isPending,
    onboardingStatus.data,
    router,
    nextPath,
  ]);

  function patchData(patch: Partial<AuthData>) {
    setData((prev) => (prev ? { ...prev, ...patch } : prev));
  }

  async function applyServerStepAfterAction() {
    const statusResult = await onboardingStatus.refetch();
    const sessionResult = await refetchSession();
    const status = statusResult.data;
    const nextUser = sessionResult.data ?? user;
    if (!status) return;
    if (status.completed && nextUser) {
      navigateForUser(router, nextUser, nextPath);
      return;
    }
    const nextStep = flowStepFromStatus(status, nextUser ?? user);
    setStep(nextStep);
  }

  async function handleHandleContinue() {
    if (!data) return;
    setStepBusy(true);
    try {
      const handle = apiHandle(data.handle);
      if (handle.length >= 3) {
        await updateProfile.mutateAsync({ handle });
      }
      const statusResult = await onboardingStatus.refetch();
      await refetchSession();
      const status = statusResult.data;
      if (status?.completed && user) {
        navigateForUser(router, user, nextPath);
      } else {
        const next = flowStepFromStatus(status, user);
        setStep(next === "handle" ? "world" : next);
      }
    } finally {
      setStepBusy(false);
    }
  }

  async function handleWorldContinue() {
    if (!data) return;
    setStepBusy(true);
    try {
      if (data.interests.length > 0) {
        await updateProfile.mutateAsync({ interests: [...data.interests] });
      }
      goTo("business");
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not save your interests. Try again.",
      });
    } finally {
      setStepBusy(false);
    }
  }

  async function skipWithAdvance() {
    setStepBusy(true);
    try {
      await advanceOnboarding.mutateAsync();
      await applyServerStepAfterAction();
    } finally {
      setStepBusy(false);
    }
  }

  async function finishOnboarding() {
    if (!data) return;
    setStepBusy(true);
    try {
      await completeOnboarding.mutateAsync(data);
      try {
        await advanceOnboarding.mutateAsync();
      } catch {
        // server may already be complete after profile patch
      }
      const runsBusiness = data.runsBusiness === true;
      if (runsBusiness) {
        goTo("plans");
      } else {
        await applyServerStepAfterAction();
        goTo("welcome");
      }
    } catch {
      if (data.runsBusiness === true) {
        goTo("plans");
      } else {
        goTo("welcome");
      }
    } finally {
      setStepBusy(false);
    }
  }

  function handlePlanContinue(planId: MembershipPlanId) {
    patchData({ selectedPlan: planId });
    goTo("welcome");
  }

  function handlePlansSkip() {
    goTo("welcome");
  }

  async function handleWelcomeContinue() {
    setStepBusy(true);
    try {
      if (onboardingStatus.data && !onboardingStatus.data.completed) {
        try {
          await advanceOnboarding.mutateAsync();
        } catch {
          // ignore
        }
      }
      const refreshed = await refetchSession();
      const nextUser = refreshed.data ?? user;
      if (nextUser) {
        navigateForUser(router, nextUser, nextPath);
      } else {
        router.push(nextPath?.startsWith("/") ? nextPath : "/home");
      }
    } finally {
      setStepBusy(false);
    }
  }

  if (!getCookie(AUTH_ACCESS_COOKIE)) {
    router.replace("/signin");
    return null;
  }

  const loading =
    isPending
    || onboardingStatus.isPending
    || !data
    || !user;

  if (loading) {
    return (
      <AuthShell slider={<AuthSlider />}>
        <div className="h-64 animate-pulse rounded-xl bg-neutral-surface" />
      </AuthShell>
    );
  }

  const onboardingData = data;
  const busy = stepBusy || advanceOnboarding.isPending || updateProfile.isPending;

  function renderStep() {
    switch (step) {
      case "handle":
        return (
          <HandleStep
            data={onboardingData}
            onChange={patchData}
            onBack={() => router.push("/signin")}
            onContinue={() => void handleHandleContinue()}
            isSubmitting={busy}
          />
        );
      case "world":
        return (
          <WorldStep
            data={onboardingData}
            onChange={patchData}
            onBack={() => goBack("handle")}
            onContinue={() => void handleWorldContinue()}
            onSkip={() => void skipWithAdvance()}
          />
        );
      case "business":
        return (
          <BusinessStep
            data={onboardingData}
            onChange={patchData}
            onBack={() => goBack("world")}
            onContinue={() => void finishOnboarding()}
          />
        );
      case "plans":
        return (
          <PlansStep
            onSkip={handlePlansSkip}
            onContinue={handlePlanContinue}
            payerEmail={onboardingData.email || user?.email}
            isSubmitting={busy}
          />
        );
      case "welcome":
        return (
          <WelcomeStep
            data={onboardingData}
            onSkip={() => void handleWelcomeContinue()}
            onContinue={() => void handleWelcomeContinue()}
          />
        );
      default:
        return null;
    }
  }

  return (
    <AuthShell slider={<AuthSlider />} hideSlider={step === "plans"}>
      <div key={step} className="animate-in fade-in duration-300">
        {renderStep()}
      </div>
    </AuthShell>
  );
}