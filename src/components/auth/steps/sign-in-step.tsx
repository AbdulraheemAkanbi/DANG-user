"use client";

import * as React from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import {
  AuthBackButton,
  AuthFooterLink,
  AuthPanel,
} from "../auth-chrome";
import type { AuthData } from "../types";

type SignInStepProps = {
  data: AuthData;
  onChange: (patch: Partial<AuthData>) => void;
  onBack: () => void;
  onSubmit: () => void;
  switchHref: string;
  isSubmitting?: boolean;
  submitError?: string | null;
  successNotice?: string | null;
};

export function SignInStep({
  data,
  onChange,
  onBack,
  onSubmit,
  switchHref,
  isSubmitting = false,
  submitError,
  successNotice,
}: SignInStepProps) {
  const [errors, setErrors] = React.useState<{
    email?: string;
    password?: string;
  }>({});

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (!data.email.includes("@")) {
      next.email = "That does not look like a complete email address.";
    }
    if (!data.password) {
      next.password = "Enter your password.";
    } else if (data.password.length < 8) {
      next.password = "Password should be at least 8 characters.";
    }
    setErrors(next);
    if (Object.keys(next).length === 0) onSubmit();
  }

  return (
    <AuthPanel
      topLeft={<AuthBackButton onClick={onBack} />}
      footer={
        <AuthFooterLink
          prompt="new here?"
          actionLabel="create account"
          href={switchHref}
        />
      }
    >
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-h2 text-neutral-black">Sign in</h1>
          <p className="text-body text-neutral-secondary">
            Good to see you again.
          </p>
        </div>

        {successNotice ? (
          <p className="rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800">
            {successNotice}
          </p>
        ) : null}
        {submitError ? (
          <p className="text-sm text-error">{submitError}</p>
        ) : null}

        <div className="space-y-4">
          <Input
            label="Email address"
            type="email"
            value={data.email}
            onChange={(e) => onChange({ email: e.target.value })}
            placeholder="aisha.johnson@gmail.com"
            error={errors.email}
            autoComplete="email"
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-dark">
                Password
              </span>
              <Link
                href="/forgot-password"
                className="text-sm font-bold text-primary-500 hover:text-primary-600"
              >
                forgot password?
              </Link>
            </div>
            <PasswordInput
              value={data.password}
              onChange={(e) => onChange({ password: e.target.value })}
              error={errors.password}
              autoComplete="current-password"
            />
          </div>
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign In"}
        </Button>
      </form>
    </AuthPanel>
  );
}
