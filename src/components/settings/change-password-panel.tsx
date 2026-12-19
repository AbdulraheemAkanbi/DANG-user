"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { useChangePasswordMutation } from "@/app/(app)/settings/api-requests/change-password";
import { handleApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { cn } from "@/lib/utils";

function passwordChecks(password: string) {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
}

export function ChangePasswordPanel() {
  const changePassword = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [success, setSuccess] = React.useState<string | null>(null);

  const checks = passwordChecks(newPassword);
  const strengthScore = Object.values(checks).filter(Boolean).length;

  function validate() {
    const next: Record<string, string> = {};
    if (!currentPassword) {
      next.currentPassword = "Enter your current password.";
    }
    if (newPassword.length < 8) {
      next.newPassword = "Use at least 8 characters.";
    }
    if (newPassword !== confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }
    if (
      currentPassword
      && newPassword
      && currentPassword === newPassword
    ) {
      next.newPassword = "Choose a password different from your current one.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSuccess(null);
    if (!validate()) return;

    try {
      await changePassword.mutateAsync({
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrors({});
      setSuccess("Password updated. You're still signed in on this device.");
    } catch (error) {
      setErrors({
        form: handleApiError(error, {
          fallback:
            "Could not update your password. Check your current password and try again.",
        }),
      });
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)}>
      <h2 className="text-lg font-bold text-neutral-black">Change Password</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        Update your login password. You&apos;ll stay signed in on this device.
      </p>

      {errors.form ? (
        <p className="mt-4 text-sm text-error">{errors.form}</p>
      ) : null}
      {success ? (
        <p className="mt-4 text-sm text-success">{success}</p>
      ) : null}

      <div className="mt-5 space-y-4">
        <PasswordInput
          label="Current Password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          error={errors.currentPassword}
          autoComplete="current-password"
        />
        <div>
          <PasswordInput
            label="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={errors.newPassword}
            autoComplete="new-password"
          />
          <div className="mt-3 flex gap-1">
            {[1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={cn(
                  "h-1 flex-1 rounded-full",
                  i <= strengthScore ? "bg-emerald-500" : "bg-neutral-border",
                )}
              />
            ))}
          </div>
          <p
            className={cn(
              "mt-2 text-xs font-semibold",
              strengthScore >= 3 ? "text-emerald-600" : "text-neutral-secondary",
            )}
          >
            {strengthScore >= 4
              ? "Strong password"
              : strengthScore >= 3
                ? "Good password"
                : "Add strength with the tips below"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(
              [
                ["8+ characters", checks.length],
                ["Uppercase letter", checks.upper],
                ["A number", checks.number],
                ["A symbol", checks.symbol],
              ] as const
            ).map(([req, met]) => (
              <span
                key={req}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
                  met
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-neutral-surface text-neutral-secondary",
                )}
              >
                {met ? (
                  <Check className="size-3" />
                ) : (
                  <span className="size-3 rounded-full border border-neutral-border" />
                )}
                {req}
              </span>
            ))}
          </div>
        </div>
        <PasswordInput
          label="Confirm New Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" asChild type="button">
          <Link href="/settings">Cancel</Link>
        </Button>
        <Button
          type="submit"
          variant="brand"
          disabled={changePassword.isPending}
        >
          {changePassword.isPending ? "Updating…" : "Update Password"}
        </Button>
      </div>
    </form>
  );
}