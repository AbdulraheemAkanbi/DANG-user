"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AuthBackButton, AuthPanel } from "../auth-chrome";
import type { AuthData } from "../types";

const OTP_LENGTH = 6;

type OtpStepProps = {
  data: AuthData;
  onBack: () => void;
  onVerified: (code: string) => void;
  onDifferentMethod: () => void;
  onResend?: () => void;
  isSubmitting?: boolean;
  submitError?: string | null;
  isResending?: boolean;
  resendNotice?: string | null;
  resendCooldownSeconds?: number;
  /** Overrides masked destination in the subtitle (e.g. password reset). */
  targetLabel?: string;
  heading?: string;
  verifyLabel?: string;
};

export function OtpStep({
  data,
  onBack,
  onVerified,
  onDifferentMethod,
  onResend,
  isSubmitting = false,
  submitError,
  isResending = false,
  resendNotice,
  resendCooldownSeconds = 28,
  targetLabel,
  heading = "Enter your code",
  verifyLabel = "Verify and continue",
}: OtpStepProps) {
  const [digits, setDigits] = React.useState(
    () => Array.from({ length: OTP_LENGTH }, () => "")
  );
  const [seconds, setSeconds] = React.useState(resendCooldownSeconds);
  const inputsRef = React.useRef<Array<HTMLInputElement | null>>([]);

  React.useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  const maskedTarget =
    targetLabel
    ?? (data.signupMethod === "phone"
      ? `${data.countryCode} ${data.phone.slice(0, 3)} ${data.phone.slice(3, 6)} ****`
      : data.email.replace(/(.{2}).+(@.+)/, "$1***$2"));

  function updateDigit(index: number, value: string) {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH)
      .split("");
    if (!pasted.length) return;
    const next = Array.from({ length: OTP_LENGTH }, () => "");
    pasted.forEach((digit, i) => {
      next[i] = digit;
    });
    setDigits(next);
    inputsRef.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  }

  const code = digits.join("");
  const complete = code.length === OTP_LENGTH;

  React.useEffect(() => {
    setSeconds(resendCooldownSeconds);
  }, [resendCooldownSeconds]);

  function handleResend() {
    onResend?.();
  }

  return (
    <AuthPanel
      topLeft={<AuthBackButton onClick={onBack} />}
      topRight={
        <button
          type="button"
          className="text-sm font-bold text-primary-500 hover:text-primary-600"
        >
          Need help?
        </button>
      }
    >
      <div className="space-y-8 text-center">
        <div
          className="relative mx-auto size-[100px] rounded-full border-2 border-[#6660E033] bg-primary-50/40"
          aria-hidden="true"
        >
          <div className="absolute left-[6px] top-[6px] flex size-[88px] items-center justify-center rounded-full border-4 border-[#FAFAF7] bg-primary-50 text-4xl">
            🔐
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-h3 text-neutral-black">{heading}</h1>
          <p className="text-body text-neutral-secondary">
            We sent a 6-digit code to {maskedTarget}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              value={digit}
              inputMode="numeric"
              maxLength={1}
              onChange={(e) => updateDigit(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              className={cn(
                "h-[84px] w-[76px] rounded-[16px] border-[1.8px] bg-neutral-white text-center text-xl font-semibold text-neutral-black sm:h-[84px] sm:w-[52px] sm:text-2xl",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 focus-visible:border-primary-500",
                digit ? "border-primary-500" : "border-[#E5E3DD]"
              )}
            />
          ))}
        </div>

        {submitError ? (
          <p className="text-sm text-error">{submitError}</p>
        ) : null}
        {resendNotice ? (
          <p className="text-sm text-success">{resendNotice}</p>
        ) : null}

        <div className="space-y-2 text-sm">
          {seconds > 0 ? (
            <p className="text-neutral-secondary">
              Didn’t get a code?{" "}
              <span className="font-bold text-primary-500">
                Resend in 0:{String(seconds).padStart(2, "0")}
              </span>
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="font-bold text-primary-500 hover:text-primary-600 disabled:opacity-60"
            >
              {isResending ? "Sending…" : "Resend code"}
            </button>
          )}
          <p className="text-neutral-secondary">
            or{" "}
            <button
              type="button"
              onClick={onDifferentMethod}
              className="font-bold text-primary-500 hover:text-primary-600"
            >
              try a different method
            </button>
          </p>
        </div>

        <Button
          className="w-full"
          disabled={!complete || isSubmitting}
          onClick={() => onVerified(code)}
        >
          {isSubmitting ? "Verifying…" : verifyLabel}
        </Button>
      </div>
    </AuthPanel>
  );
}