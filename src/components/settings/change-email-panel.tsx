"use client";

import * as React from "react";
import Link from "next/link";
import { Info, Mail } from "lucide-react";
import {
  useRequestEmailChangeMutation,
  useVerifyEmailChangeMutation,
} from "@/app/(app)/settings/api-requests/email-change";
import { useAuthSession } from "@/app/signin/request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { handleApiError } from "@/lib/api-error";

export function ChangeEmailPanel() {
  const { data: user } = useAuthSession();
  const requestChange = useRequestEmailChangeMutation();
  const verifyChange = useVerifyEmailChangeMutation();

  const [step, setStep] = React.useState<"form" | "code">("form");
  const [newEmail, setNewEmail] = React.useState("");
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [code, setCode] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [success, setSuccess] = React.useState<string | null>(null);

  const currentEmail = user?.email ?? "—";

  async function handleRequest(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});
    setSuccess(null);
    const next: Record<string, string> = {};
    const email = newEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.newEmail = "Enter a valid email address.";
    }
    if (!currentPassword) {
      next.currentPassword = "Enter your current password.";
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    try {
      await requestChange.mutateAsync({ newEmail: email, currentPassword });
      setStep("code");
      setCode("");
    } catch (error) {
      setErrors({
        form: handleApiError(error, {
          fallback: "Could not start email change. Try again.",
        }),
      });
    }
  }

  async function handleVerify(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});
    if (!/^\d{6}$/.test(code)) {
      setErrors({ code: "Enter the 6-digit code from your new email." });
      return;
    }

    try {
      await verifyChange.mutateAsync({ code });
      setSuccess("Email updated successfully.");
      setStep("form");
      setNewEmail("");
      setCurrentPassword("");
      setCode("");
    } catch (error) {
      setErrors({
        form: handleApiError(error, {
          fallback: "That code didn’t work. Try again.",
        }),
      });
    }
  }

  if (step === "code") {
    return (
      <form onSubmit={(e) => void handleVerify(e)}>
        <h2 className="text-lg font-bold">Verify new email</h2>
        <p className="mt-1 text-sm text-neutral-secondary">
          Enter the 6-digit code we sent to{" "}
          <span className="font-medium text-neutral-dark">{newEmail}</span>.
        </p>
        {errors.form ? (
          <p className="mt-4 text-sm text-error">{errors.form}</p>
        ) : null}
        {success ? (
          <p className="mt-4 text-sm text-success">{success}</p>
        ) : null}
        <div className="mt-5">
          <Input
            label="Verification code"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) =>
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            error={errors.code}
            placeholder="123456"
          />
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep("form")}
          >
            Back
          </Button>
          <Button type="submit" variant="brand" disabled={verifyChange.isPending}>
            {verifyChange.isPending ? "Confirming…" : "Confirm email"}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={(e) => void handleRequest(e)}>
      <h2 className="text-lg font-bold">Update Email Address</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        We&apos;ll send a 6-digit code to your new email address.
      </p>
      <div className="mt-5">
        <p className="text-sm font-semibold">Current email</p>
        <div className="mt-2 flex items-center justify-between rounded-xl border border-neutral-border px-4 py-3 text-sm">
          <span>{currentEmail}</span>
          {user?.isEmailVerified ? (
            <span className="text-xs font-semibold text-emerald-600">
              Verified
            </span>
          ) : null}
        </div>
      </div>
      {errors.form ? (
        <p className="mt-4 text-sm text-error">{errors.form}</p>
      ) : null}
      {success ? (
        <p className="mt-4 text-sm text-success">{success}</p>
      ) : null}
      <div className="mt-4 space-y-4">
        <Input
          label="New email address"
          type="email"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          error={errors.newEmail}
          autoComplete="email"
        />
        <PasswordInput
          label="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          error={errors.currentPassword}
          autoComplete="current-password"
        />
      </div>
      <p className="mt-4 flex gap-2 rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-primary-800">
        <Info className="size-4 shrink-0" />
        Your current email stays active until you confirm the code at the new
        address.
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" asChild type="button">
          <Link href="/settings">Cancel</Link>
        </Button>
        <Button
          type="submit"
          variant="brand"
          className="gap-2"
          disabled={requestChange.isPending}
        >
          <Mail className="size-4" />
          {requestChange.isPending ? "Sending…" : "Send code"}
        </Button>
      </div>
    </form>
  );
}