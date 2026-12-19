"use client";

import * as React from "react";
import { Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { PhoneInput } from "@/components/ui/phone-input";
import {
  AuthBackButton,
  AuthFooterLink,
  AuthPanel,
} from "../auth-chrome";
import { isValidSignupPhone } from "@/lib/auth/phone";

import type { AuthData } from "../types";

type SignUpStepProps = {
  data: AuthData;
  onChange: (patch: Partial<AuthData>) => void;
  onBack: () => void;
  onContinue: () => void;
  switchHref: string;
  isSubmitting?: boolean;
  submitError?: string | null;
};

export function SignUpStep({
  data,
  onChange,
  onBack,
  onContinue,
  switchHref,
  isSubmitting = false,
  submitError,
}: SignUpStepProps) {
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const canContinue =
    Boolean(data.firstName.trim()) &&
    Boolean(data.lastName.trim()) &&
    Boolean(data.password) &&
    Boolean(data.confirmPassword) &&
    (data.signupMethod === "email"
      ? Boolean(data.email.trim())
      : Boolean(data.phone.trim()));

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};

    if (!data.firstName.trim()) next.firstName = "First name is required.";
    if (!data.lastName.trim()) next.lastName = "Last name is required.";

    if (data.signupMethod === "email") {
      const email = data.email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        next.email = "That does not look like a complete email address.";
      }
    } else if (!isValidSignupPhone(data)) {
      next.phone = "Enter a valid phone number for your country.";
    }

    if (data.password.length < 8) {
      next.password = "Password should be at least 8 characters.";
    }
    if (data.password !== data.confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }

    setErrors(next);
    if (Object.keys(next).length === 0) onContinue();
  }

  return (
    <AuthPanel
      topLeft={<AuthBackButton onClick={onBack} />}
      footer={
        <AuthFooterLink
          prompt="already have an account?"
          actionLabel="sign in"
          href={switchHref}
        />
      }
      className="justify-start py-2"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-h2 text-neutral-black">
            Welcome to DANG!
          </h1>
          <p className="text-body text-neutral-secondary">
            Let us start by getting to know you.
          </p>
        </div>

        {submitError ? (
          <p className="text-sm text-error">{submitError}</p>
        ) : null}

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="First name"
              required
              value={data.firstName}
              onChange={(e) => onChange({ firstName: e.target.value })}
              placeholder="Amara"
              error={errors.firstName}
              autoComplete="given-name"
            />
            <Input
              label="Last name"
              required
              value={data.lastName}
              onChange={(e) => onChange({ lastName: e.target.value })}
              placeholder="E.g Doe"
              error={errors.lastName}
              autoComplete="family-name"
            />
          </div>

          {data.signupMethod === "email" ? (
            <Input
              label="Email address"
              required
              type="email"
              value={data.email}
              onChange={(e) => onChange({ email: e.target.value })}
              placeholder="E.g email@emailer.com"
              error={errors.email}
              autoComplete="email"
            />
          ) : (
            <PhoneInput
              required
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

          <PasswordInput
            label="Password"
            required
            value={data.password}
            onChange={(e) => onChange({ password: e.target.value })}
            error={errors.password}
            autoComplete="new-password"
          />
          <PasswordInput
            label="Confirm password"
            required
            value={data.confirmPassword}
            onChange={(e) => onChange({ confirmPassword: e.target.value })}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
        </div>

        <div className="flex items-center justify-between gap-4 pt-2">
          <p className="flex items-center gap-2 text-xs text-neutral-placeholder">
            <Lock className="size-3.5" />
            Your data is encrypted and secure
          </p>
          <Button
            type="submit"
            variant="pill"
            disabled={!canContinue || isSubmitting}
          >
            {isSubmitting ? "Continuing…" : "→ Continue"}
          </Button>
        </div>
      </form>
    </AuthPanel>
  );
}
