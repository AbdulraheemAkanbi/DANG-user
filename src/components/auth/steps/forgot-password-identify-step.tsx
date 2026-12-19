"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import { isValidSignupPhone, toE164Phone } from "@/lib/auth/phone";
import {
  AuthBackButton,
  AuthFooterLink,
  AuthPanel,
} from "../auth-chrome";
import type { SignupMethod } from "../types";

export type ForgotIdentifyState = {
  method: SignupMethod;
  email: string;
  phone: string;
  countryIso: string;
  countryCode: string;
};

type ForgotPasswordIdentifyStepProps = {
  data: ForgotIdentifyState;
  onChange: (patch: Partial<ForgotIdentifyState>) => void;
  onBack: () => void;
  onContinue: () => void;
  isSubmitting?: boolean;
  submitError?: string | null;
};

export function ForgotPasswordIdentifyStep({
  data,
  onChange,
  onBack,
  onContinue,
  isSubmitting = false,
  submitError,
}: ForgotPasswordIdentifyStepProps) {
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (data.method === "email") {
      const email = data.email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        next.email = "That does not look like a complete email address.";
      }
    } else if (!isValidSignupPhone(data)) {
      next.phone = "Enter a valid phone number for your country.";
    } else if (!toE164Phone(data)) {
      next.phone = "Enter a valid phone number.";
    }
    setErrors(next);
    if (Object.keys(next).length === 0) onContinue();
  }

  function switchMethod(method: SignupMethod) {
    onChange({ method });
    setErrors({});
  }

  return (
    <AuthPanel
      topLeft={<AuthBackButton onClick={onBack} />}
      footer={
        <AuthFooterLink
          prompt="remember your password?"
          actionLabel="sign in"
          href="/signin"
        />
      }
    >
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-h2 text-neutral-black">Reset password</h1>
          <p className="text-body text-neutral-secondary">
            We&apos;ll send a 6-digit code to confirm it&apos;s you.
          </p>
        </div>

        {submitError ? (
          <p className="text-sm text-error">{submitError}</p>
        ) : null}

        <div className="space-y-4">
          {data.method === "email" ? (
            <Input
              label="Email address"
              type="email"
              value={data.email}
              onChange={(e) => onChange({ email: e.target.value })}
              placeholder="aisha.johnson@gmail.com"
              error={errors.email}
              autoComplete="email"
            />
          ) : (
            <PhoneInput
              label="Phone number"
              countryIso={data.countryIso}
              phone={data.phone}
              error={errors.phone}
              onCountryChange={(country) =>
                onChange({
                  countryIso: country.iso,
                  countryCode: country.dialCode,
                })
              }
              onPhoneChange={(phone) => onChange({ phone })}
            />
          )}

          <p className="text-sm text-neutral-secondary">
            {data.method === "email" ? (
              <>
                Prefer SMS?{" "}
                <button
                  type="button"
                  onClick={() => switchMethod("phone")}
                  className="font-bold text-primary-500 hover:text-primary-600"
                >
                  Use your phone number
                </button>
              </>
            ) : (
              <>
                Prefer email?{" "}
                <button
                  type="button"
                  onClick={() => switchMethod("email")}
                  className="font-bold text-primary-500 hover:text-primary-600"
                >
                  Use your email address
                </button>
              </>
            )}
          </p>
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Sending code…" : "Send reset code"}
        </Button>
      </form>
    </AuthPanel>
  );
}