"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCompleteTwoFactorLoginMutation,
  useResendTwoFactorLoginMutation,
  useSignInMutation,
} from "@/app/signin/request";
import { applyAuthAndNavigate } from "@/lib/auth/navigate-after-auth";
import { parseLoginTwoFactorChallenge } from "@/lib/auth/two-factor";
import { useQueryClient } from "@tanstack/react-query";
import { SignInTwoFactorStep } from "./steps/sign-in-two-factor-step";
import { AuthShell } from "./auth-shell";
import { AuthSlider } from "./auth-slider";
import { MethodsStep } from "./steps/methods-step";
import { SignInStep } from "./steps/sign-in-step";
import { handleApiError } from "@/lib/api-error";
import { INITIAL_AUTH_DATA, type AuthData, type SigninStep } from "./types";
import { useStepper } from "./use-stepper";

export function SigninFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { step, goTo, goBack } = useStepper<SigninStep>("methods");
  const [data, setData] = React.useState<AuthData>(INITIAL_AUTH_DATA);
  const [signInError, setSignInError] = React.useState<string | null>(null);
  const passwordUpdated = searchParams.get("reset") === "1";
  const [challengeToken, setChallengeToken] = React.useState<string | null>(
    null,
  );
  const [twoFactorError, setTwoFactorError] = React.useState<string | null>(
    null,
  );
  const [resendNotice, setResendNotice] = React.useState<string | null>(null);
  const queryClient = useQueryClient();
  const signIn = useSignInMutation();
  const completeTwoFactor = useCompleteTwoFactorLoginMutation();
  const resendTwoFactor = useResendTwoFactorLoginMutation();

  function patchData(patch: Partial<AuthData>) {
    setData((prev) => ({ ...prev, ...patch }));
  }

  async function handleSignIn() {
    setSignInError(null);
    try {
      const auth = await signIn.mutateAsync({
        email: data.email.trim(),
        password: data.password,
      });
      await applyAuthAndNavigate(
        auth,
        router,
        queryClient,
        searchParams.get("next"),
      );
    } catch (error) {
      const challenge = parseLoginTwoFactorChallenge(error);
      if (challenge) {
        setChallengeToken(challenge.challengeToken);
        setSignInError(null);
        goTo("two-factor");
        return;
      }
      handleApiError(error, {
        fallback: "Sign in failed. Check your email and password.",
        setError: setSignInError,
      });
    }
  }

  async function handleTwoFactorSubmit(code: string) {
    if (!challengeToken) return;
    setTwoFactorError(null);
    setResendNotice(null);
    try {
      const auth = await completeTwoFactor.mutateAsync({
        challengeToken,
        code,
      });
      await applyAuthAndNavigate(
        auth,
        router,
        queryClient,
        searchParams.get("next"),
      );
    } catch (error) {
      handleApiError(error, {
        fallback: "That code didn’t work. Try again or use a backup code.",
        setError: setTwoFactorError,
      });
    }
  }

  async function handleTwoFactorResend() {
    if (!challengeToken) return;
    setTwoFactorError(null);
    setResendNotice(null);
    try {
      const data = await resendTwoFactor.mutateAsync({ challengeToken });
      if (data?.challengeToken) {
        setChallengeToken(data.challengeToken);
      }
      setResendNotice("We sent a new SMS code.");
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not resend the code. Try again.",
        setError: setTwoFactorError,
      });
    }
  }

  function renderStep() {
    switch (step) {
      case "methods":
        return (
          <MethodsStep
            mode="welcome-back"
            onBack={() => router.push("/")}
            onEmail={() => goTo("form")}
            onPhone={() => goTo("form")}
            switchHref="/signup"
            enableGoogleOneTap
          />
        );
      case "two-factor":
        return (
          <SignInTwoFactorStep
            onBack={() => {
              setChallengeToken(null);
              goBack("form");
            }}
            onSubmit={(code) => void handleTwoFactorSubmit(code)}
            onResend={() => void handleTwoFactorResend()}
            isSubmitting={completeTwoFactor.isPending}
            isResending={resendTwoFactor.isPending}
            submitError={twoFactorError}
            resendNotice={resendNotice}
          />
        );
      case "form":
        return (
          <SignInStep
            data={data}
            onChange={patchData}
            onBack={() => goBack("methods")}
            onSubmit={() => void handleSignIn()}
            switchHref="/signup"
            isSubmitting={signIn.isPending}
            submitError={signInError}
            successNotice={
              passwordUpdated
                ? "Your password was updated. Sign in with your new password."
                : null
            }
          />
        );
      default:
        return null;
    }
  }

  return (
    <AuthShell slider={<AuthSlider />}>
      <div key={step} className="animate-in fade-in duration-300">
        {renderStep()}
      </div>
    </AuthShell>
  );
}