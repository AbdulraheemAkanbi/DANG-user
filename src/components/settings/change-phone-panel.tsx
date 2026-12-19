"use client";

import * as React from "react";
import Link from "next/link";
import { Shield } from "lucide-react";
import {
  useRequestPhoneChangeMutation,
  useVerifyPhoneChangeMutation,
} from "@/app/(app)/settings/api-requests/phone-change";
import { useAuthSession } from "@/app/signin/request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { PhoneInput } from "@/components/ui/phone-input";
import {
  isValidSignupPhone,
  toE164FromDialAndNational,
} from "@/lib/auth/phone";
import { handleApiError } from "@/lib/api-error";

export function ChangePhonePanel() {
  const { data: user } = useAuthSession();
  const requestChange = useRequestPhoneChangeMutation();
  const verifyChange = useVerifyPhoneChangeMutation();

  const [step, setStep] = React.useState<"form" | "code">("form");
  const [countryIso, setCountryIso] = React.useState("NG");
  const [countryCode, setCountryCode] = React.useState("+234");
  const [phone, setPhone] = React.useState("");
  const [pendingE164, setPendingE164] = React.useState("");
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [code, setCode] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [success, setSuccess] = React.useState<string | null>(null);

  async function handleRequest(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});
    setSuccess(null);

    if (!currentPassword) {
      setErrors({ currentPassword: "Enter your current password." });
      return;
    }
    if (!isValidSignupPhone({ phone, countryIso })) {
      setErrors({ phone: "Enter a valid phone number for your country." });
      return;
    }

    const newPhone = toE164FromDialAndNational(countryCode, phone);

    try {
      await requestChange.mutateAsync({ newPhone, currentPassword });
      setPendingE164(newPhone);
      setStep("code");
      setCode("");
    } catch (error) {
      setErrors({
        form: handleApiError(error, {
          fallback: "Could not send the code. Try again.",
        }),
      });
    }
  }

  async function handleVerify(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});
    if (!/^\d{6}$/.test(code)) {
      setErrors({ code: "Enter the 6-digit SMS code." });
      return;
    }

    try {
      await verifyChange.mutateAsync({ newPhone: pendingE164, code });
      setSuccess("Phone number updated successfully.");
      setStep("form");
      setPhone("");
      setCurrentPassword("");
      setCode("");
      setPendingE164("");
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
        <h2 className="text-lg font-bold">Verify new number</h2>
        <p className="mt-1 text-sm text-neutral-secondary">
          Enter the 6-digit code we sent to your new number.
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
            {verifyChange.isPending ? "Confirming…" : "Confirm number"}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={(e) => void handleRequest(e)}>
      <h2 className="text-lg font-bold">Update Phone Number</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        We&apos;ll send a 6-digit code by SMS to verify your new number.
      </p>
      {user?.phone ? (
        <p className="mt-3 text-sm text-neutral-secondary">
          Current: <span className="font-medium text-neutral-dark">{user.phone}</span>
        </p>
      ) : null}
      {errors.form ? (
        <p className="mt-4 text-sm text-error">{errors.form}</p>
      ) : null}
      {success ? (
        <p className="mt-4 text-sm text-success">{success}</p>
      ) : null}
      <div className="mt-5 space-y-4">
        <PhoneInput
          countryIso={countryIso}
          phone={phone}
          error={errors.phone}
          onCountryChange={(country) => {
            setCountryIso(country.iso);
            setCountryCode(country.dialCode);
          }}
          onPhoneChange={setPhone}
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
        <Shield className="size-4 shrink-0" />
        Your number is used for sign-in alerts and account recovery. It&apos;s
        never shown on your profile.
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" asChild type="button">
          <Link href="/settings">Cancel</Link>
        </Button>
        <Button type="submit" variant="brand" disabled={requestChange.isPending}>
          {requestChange.isPending ? "Sending…" : "Send code"}
        </Button>
      </div>
    </form>
  );
}