"use client";

import * as React from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { AuthBackButton, AuthPanel } from "../auth-chrome";

function passwordChecks(password: string) {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
}

type ResetNewPasswordStepProps = {
  onBack?: () => void;
  onSubmit: (newPassword: string) => void;
  isSubmitting?: boolean;
  submitError?: string | null;
  title?: string;
  description?: string;
};

export function ResetNewPasswordStep({
  onBack,
  onSubmit,
  isSubmitting = false,
  submitError,
  title = "Choose a new password",
  description = "Use at least 8 characters. You'll use this to sign in from now on.",
}: ResetNewPasswordStepProps) {
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const checks = passwordChecks(newPassword);
  const strengthHits = Object.values(checks).filter(Boolean).length;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (newPassword.length < 8) {
      next.newPassword = "Use at least 8 characters.";
    }
    if (newPassword !== confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }
    setErrors(next);
    if (Object.keys(next).length === 0) onSubmit(newPassword);
  }

  return (
    <AuthPanel
      topLeft={
        onBack ? <AuthBackButton onClick={onBack} /> : (
          <span className="size-10" aria-hidden />
        )
      }
    >
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-h2 text-neutral-black">{title}</h1>
          <p className="text-body text-neutral-secondary">{description}</p>
        </div>

        {submitError ? (
          <p className="text-sm text-error">{submitError}</p>
        ) : null}

        <div className="space-y-4">
          <PasswordInput
            label="New password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={errors.newPassword}
            autoComplete="new-password"
          />
          {newPassword ? (
            <p className="text-xs text-neutral-secondary">
              {strengthHits >= 4
                ? "Strong password"
                : strengthHits >= 2
                  ? "Good password"
                  : "Add uppercase, a number, or a symbol for a stronger password"}
            </p>
          ) : null}
          <PasswordInput
            label="Confirm new password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Updating password…" : "Update password"}
        </Button>

        <p className="text-center text-sm text-neutral-secondary">
          <Link
            href="/signin"
            className="font-bold text-primary-500 hover:text-primary-600"
          >
            Back to sign in
          </Link>
        </p>
      </form>
    </AuthPanel>
  );
}