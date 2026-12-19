"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  useResendEmailVerificationMutation,
  useVerifyEmailMutation,
} from "@/app/signup/api-requests/email-verification";
import {
  useSendPhoneOtpMutation,
  useVerifyPhoneOtpMutation,
} from "@/app/signup/api-requests/phone-otp";
import { useAdvanceOnboardingMutation } from "@/app/onboarding/api-requests";
import { useUpdateProfileMutation } from "@/app/(app)/profile/api-requests/users/profile";
import {
  useCompleteOnboardingMutation,
  useRegisterMutation,
} from "@/app/signup/request";
import { apiHandle } from "@/lib/users/handle";
import { AuthShell } from "./auth-shell";
import { AuthSlider } from "./auth-slider";
import { BusinessStep } from "./steps/business-step";
import { HandleStep } from "./steps/handle-step";
import { MethodsStep } from "./steps/methods-step";
import { OtpStep } from "./steps/otp-step";
import { SignUpStep } from "./steps/sign-up-step";
import { PlansStep } from "./steps/plans-step";
import { WelcomeStep } from "./steps/welcome-step";
import { WorldStep } from "./steps/world-step";
import type { MembershipPlanId } from "@/lib/auth/membership-plans";
import {
  INITIAL_AUTH_DATA,
  type AuthData,
  type SignupMethod,
  type SignupStep,
} from "./types";
import { handleApiError } from "@/lib/api-error";
import { useStepper } from "./use-stepper";

export function SignupFlow() {
  const router = useRouter();
  const { step, goTo, goBack } = useStepper<SignupStep>("methods");
  const [data, setData] = React.useState<AuthData>(INITIAL_AUTH_DATA);
  const [detailsError, setDetailsError] = React.useState<string | null>(null);
  const [otpError, setOtpError] = React.useState<string | null>(null);
  const [resendNotice, setResendNotice] = React.useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = React.useState(28);

  const register = useRegisterMutation();
  const sendOtp = useSendPhoneOtpMutation();
  const verifyPhoneOtp = useVerifyPhoneOtpMutation();
  const verifyEmail = useVerifyEmailMutation();
  const resendEmail = useResendEmailVerificationMutation();
  const completeOnboarding = useCompleteOnboardingMutation();
  const advanceOnboarding = useAdvanceOnboardingMutation();
  const updateProfile = useUpdateProfileMutation();
  const [postSignupBusy, setPostSignupBusy] = React.useState(false);

  function patchData(patch: Partial<AuthData>) {
    setData((prev) => ({ ...prev, ...patch }));
  }

  function startWith(method: SignupMethod) {
    patchData({ signupMethod: method });
    goTo("details");
  }

  async function handleDetailsContinue() {
    setDetailsError(null);
    try {
      if (data.signupMethod === "email") {
        await register.mutateAsync(data);
      } else {
        await sendOtp.mutateAsync(data);
      }
      goTo("otp");
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not continue signup. Try again.",
        setError: setDetailsError,
      });
    }
  }

  async function handleOtpVerified(code: string) {
    setOtpError(null);
    setResendNotice(null);
    if (!/^\d{6}$/.test(code)) {
      setOtpError("Enter the 6-digit code.");
      return;
    }
    try {
      if (data.signupMethod === "email") {
        await verifyEmail.mutateAsync(code);
      } else {
        await verifyPhoneOtp.mutateAsync({ data, code });
      }
      goTo("handle");
    } catch (error) {
      handleApiError(error, {
        fallback: "That code didn’t work. Try again.",
        setError: setOtpError,
      });
    }
  }

  async function handleResendCode() {
    setOtpError(null);
    setResendNotice(null);
    try {
      if (data.signupMethod === "email") {
        const result = await resendEmail.mutateAsync();
        if (result.alreadyVerified) {
          goTo("handle");
          return;
        }
        const cooldown = Math.min(60, Math.max(28, result.expiresInSeconds / 10));
        setResendCooldown(cooldown);
        setResendNotice(
          result.sent
            ? "We sent a new code to your email."
            : "Could not send a code right now. Try again shortly.",
        );
      } else {
        await sendOtp.mutateAsync(data);
        setResendCooldown(28);
        setResendNotice("We sent a new code to your phone.");
      }
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not resend the code. Try again.",
        setError: setOtpError,
      });
    }
  }

  async function handleHandleContinue() {
    setPostSignupBusy(true);
    try {
      const handle = apiHandle(data.handle);
      if (handle.length >= 3) {
        await updateProfile.mutateAsync({ handle });
      }
      goTo("world");
    } finally {
      setPostSignupBusy(false);
    }
  }

  async function handleWorldSkip() {
    setPostSignupBusy(true);
    try {
      await advanceOnboarding.mutateAsync();
      goTo("business");
    } finally {
      setPostSignupBusy(false);
    }
  }

  async function handleWorldContinue() {
    setPostSignupBusy(true);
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
      setPostSignupBusy(false);
    }
  }

  async function handleBusinessContinue() {
    setPostSignupBusy(true);
    try {
      await completeOnboarding.mutateAsync(data);
      try {
        await advanceOnboarding.mutateAsync();
      } catch {
        // ignore
      }
      if (data.runsBusiness === true) {
        goTo("plans");
      } else {
        goTo("welcome");
      }
    } catch {
      if (data.runsBusiness === true) {
        goTo("plans");
      } else {
        goTo("welcome");
      }
    } finally {
      setPostSignupBusy(false);
    }
  }

  function handlePlanContinue(planId: MembershipPlanId) {
    patchData({ selectedPlan: planId });
    goTo("welcome");
  }

  function handlePlansSkip() {
    goTo("welcome");
  }

  function renderStep() {
    switch (step) {
      case "methods":
        return (
          <MethodsStep
            mode="join"
            onBack={() => router.push("/")}
            onEmail={() => startWith("email")}
            onPhone={() => startWith("phone")}
            switchHref="/signin"
            enableGoogleOneTap
          />
        );
      case "details":
        return (
          <SignUpStep
            data={data}
            onChange={patchData}
            onBack={() => goBack("methods")}
            onContinue={() => void handleDetailsContinue()}
            switchHref="/signin"
            isSubmitting={register.isPending || sendOtp.isPending}
            submitError={detailsError}
          />
        );
      case "otp":
        return (
          <OtpStep
            data={data}
            onBack={() => goBack("details")}
            onVerified={(code) => void handleOtpVerified(code)}
            onDifferentMethod={() => goTo("methods")}
            onResend={() => void handleResendCode()}
            isSubmitting={verifyEmail.isPending || verifyPhoneOtp.isPending}
            submitError={otpError}
            resendNotice={resendNotice}
            resendCooldownSeconds={resendCooldown}
            isResending={resendEmail.isPending || sendOtp.isPending}
          />
        );
      case "handle":
        return (
          <HandleStep
            data={data}
            onChange={patchData}
            onBack={() => goBack("otp")}
            onContinue={() => void handleHandleContinue()}
            isSubmitting={postSignupBusy}
          />
        );
      case "world":
        return (
          <WorldStep
            data={data}
            onChange={patchData}
            onBack={() => goBack("handle")}
            onContinue={() => void handleWorldContinue()}
            onSkip={() => void handleWorldSkip()}
          />
        );
      case "business":
        return (
          <BusinessStep
            data={data}
            onChange={patchData}
            onBack={() => goBack("world")}
            onContinue={() => void handleBusinessContinue()}
          />
        );
      case "plans":
        return (
          <PlansStep
            onSkip={handlePlansSkip}
            onContinue={handlePlanContinue}
            payerEmail={data.email || undefined}
            isSubmitting={postSignupBusy}
          />
        );
      case "welcome":
        return (
          <WelcomeStep
            data={data}
            onSkip={() => router.push("/home")}
            onContinue={() => router.push("/home")}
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