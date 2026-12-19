"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthBackButton, AuthPanel } from "../auth-chrome";

type SignInTwoFactorStepProps = {
  onBack: () => void;
  onSubmit: (code: string) => void;
  onResend?: () => void;
  isSubmitting?: boolean;
  isResending?: boolean;
  submitError?: string | null;
  resendNotice?: string | null;
};

export function SignInTwoFactorStep({
  onBack,
  onSubmit,
  onResend,
  isSubmitting = false,
  isResending = false,
  submitError,
  resendNotice,
}: SignInTwoFactorStepProps) {
  const [code, setCode] = React.useState("");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = code.trim();
    if (trimmed.length < 6) return;
    onSubmit(trimmed);
  }

  return (
    <AuthPanel topLeft={<AuthBackButton onClick={onBack} />}>
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-h2 text-neutral-black">Two-step verification</h1>
          <p className="text-body text-neutral-secondary">
            Enter the 6-digit code from your authenticator or SMS, or a backup
            code.
          </p>
        </div>

        {submitError ? (
          <p className="text-sm text-error">{submitError}</p>
        ) : null}
        {resendNotice ? (
          <p className="text-sm text-emerald-700">{resendNotice}</p>
        ) : null}

        <Input
          label="Authentication code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="123456 or backup code"
          autoComplete="one-time-code"
        />

        {onResend ? (
          <button
            type="button"
            onClick={onResend}
            disabled={isResending}
            className="text-sm font-bold text-primary-500 hover:text-primary-600 disabled:opacity-60"
          >
            {isResending ? "Sending…" : "Resend SMS code"}
          </button>
        ) : null}

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || code.trim().length < 6}
        >
          {isSubmitting ? "Signing in…" : "Verify and sign in"}
        </Button>
      </form>
    </AuthPanel>
  );
}