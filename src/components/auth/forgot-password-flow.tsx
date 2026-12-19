"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  useCheckResetCodeMutation,
  useCompletePasswordResetMutation,
  useRequestPasswordResetMutation,
} from "@/app/forgot-password/request";
import { handleApiError } from "@/lib/api-error";
import { toE164Phone } from "@/lib/auth/phone";
import { AuthShell } from "./auth-shell";
import { AuthSlider } from "./auth-slider";
import {
  ForgotPasswordIdentifyStep,
  type ForgotIdentifyState,
} from "./steps/forgot-password-identify-step";
import { OtpStep } from "./steps/otp-step";
import { ResetNewPasswordStep } from "./steps/reset-new-password-step";
import { INITIAL_AUTH_DATA, type AuthData } from "./types";
import { useStepper } from "./use-stepper";

type ForgotPasswordStep = "identify" | "code" | "password";

const INITIAL_IDENTIFY: ForgotIdentifyState = {
  method: "email",
  email: "",
  phone: "",
  countryIso: "NG",
  countryCode: "+234",
};

function resetIdentifier(data: ForgotIdentifyState) {
  if (data.method === "email") {
    return { email: data.email.trim() };
  }
  return { phone: toE164Phone(data) };
}

function maskTarget(data: ForgotIdentifyState) {
  if (data.method === "email") {
    return data.email.trim().replace(/(.{2}).+(@.+)/, "$1***$2");
  }
  const digits = data.phone.replace(/\D/g, "");
  return `${data.countryCode} ${digits.slice(0, 3)} ${digits.slice(3, 6)} ****`;
}

export function ForgotPasswordFlow() {
  const router = useRouter();
  const { step, goTo, goBack } = useStepper<ForgotPasswordStep>("identify");
  const [identify, setIdentify] =
    React.useState<ForgotIdentifyState>(INITIAL_IDENTIFY);
  const [code, setCode] = React.useState("");
  const [identifyError, setIdentifyError] = React.useState<string | null>(null);
  const [codeError, setCodeError] = React.useState<string | null>(null);
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [resendNotice, setResendNotice] = React.useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = React.useState(28);

  const requestReset = useRequestPasswordResetMutation();
  const checkCode = useCheckResetCodeMutation();
  const completeReset = useCompletePasswordResetMutation();

  const otpAuthData = React.useMemo<AuthData>(
    () => ({
      ...INITIAL_AUTH_DATA,
      signupMethod: identify.method,
      email: identify.email,
      phone: identify.phone,
      countryCode: identify.countryCode,
      countryIso: identify.countryIso,
      }),
    [identify],
  );

  async function sendResetRequest() {
    setIdentifyError(null);
    setResendNotice(null);
    try {
      await requestReset.mutateAsync(resetIdentifier(identify));
      setResendCooldown(28);
      return true;
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not send a reset code. Try again.",
        setError: setIdentifyError,
      });
      return false;
    }
  }

  async function handleIdentifyContinue() {
    const ok = await sendResetRequest();
    if (ok) goTo("code");
  }

  async function handleResend() {
    setResendNotice(null);
    setCodeError(null);
    const ok = await sendResetRequest();
    if (ok) setResendNotice("We sent a new code.");
  }

  async function handleCodeVerified(nextCode: string) {
    setCodeError(null);
    setCode(nextCode);
    try {
      await checkCode.mutateAsync({
        code: nextCode,
        ...resetIdentifier(identify),
      });
      goTo("password");
    } catch (error) {
      handleApiError(error, {
        fallback: "That code didn’t work. Check it and try again.",
        setError: setCodeError,
      });
    }
  }

  async function handlePasswordSubmit(newPassword: string) {
    setPasswordError(null);
    try {
      await completeReset.mutateAsync({
        newPassword,
        code,
        ...resetIdentifier(identify),
      });
      router.push("/signin?reset=1");
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not update your password. Try again.",
        setError: setPasswordError,
      });
    }
  }

  function renderStep() {
    switch (step) {
      case "identify":
        return (
          <ForgotPasswordIdentifyStep
            data={identify}
            onChange={(patch) => setIdentify((prev) => ({ ...prev, ...patch }))}
            onBack={() => router.push("/signin")}
            onContinue={() => void handleIdentifyContinue()}
            isSubmitting={requestReset.isPending}
            submitError={identifyError}
          />
        );
      case "code":
        return (
          <OtpStep
            data={otpAuthData}
            targetLabel={maskTarget(identify)}
            heading="Enter your reset code"
            verifyLabel="Continue"
            onBack={() => goBack("identify")}
            onVerified={(nextCode) => void handleCodeVerified(nextCode)}
            onDifferentMethod={() => goTo("identify")}
            onResend={() => void handleResend()}
            isSubmitting={checkCode.isPending}
            submitError={codeError}
            isResending={requestReset.isPending}
            resendNotice={resendNotice}
            resendCooldownSeconds={resendCooldown}
          />
        );
      case "password":
        return (
          <ResetNewPasswordStep
            onBack={() => goBack("code")}
            onSubmit={(newPassword) => void handlePasswordSubmit(newPassword)}
            isSubmitting={completeReset.isPending}
            submitError={passwordError}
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