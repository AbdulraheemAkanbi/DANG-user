"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCompletePasswordResetMutation } from "@/app/forgot-password/request";
import { handleApiError } from "@/lib/api-error";
import { AuthShell } from "./auth-shell";
import { AuthSlider } from "./auth-slider";
import { ResetNewPasswordStep } from "./steps/reset-new-password-step";
import { AuthPanel } from "./auth-chrome";
import { Button } from "@/components/ui/button";

export function ResetPasswordLinkFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const email = searchParams.get("email")?.trim();
  const phone = searchParams.get("phone")?.trim();
  const codeFromQuery = searchParams.get("code")?.trim();

  const completeReset = useCompletePasswordResetMutation();
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  async function handleSubmit(newPassword: string) {
    if (!token) return;
    setSubmitError(null);
    try {
      await completeReset.mutateAsync({
        newPassword,
        token,
        ...(email ? { email } : {}),
        ...(phone ? { phone } : {}),
        ...(codeFromQuery ? { code: codeFromQuery } : {}),
      });
      router.push("/signin?reset=1");
    } catch (error) {
      handleApiError(error, {
        fallback:
          "This reset link may be expired. Request a new code from sign in.",
        setError: setSubmitError,
      });
    }
  }

  if (!token) {
    return (
      <AuthShell slider={<AuthSlider />}>
        <AuthPanel>
          <div className="space-y-6 text-center">
            <h1 className="text-h2 text-neutral-black">Invalid reset link</h1>
            <p className="text-body text-neutral-secondary">
              This link is missing a reset token. Request a code from sign in, or
              open the full link from your email.
            </p>
            <Button asChild className="w-full">
              <Link href="/forgot-password">Reset with a code</Link>
            </Button>
            <Button variant="outline" asChild className="w-full">
              <Link href="/signin">Back to sign in</Link>
            </Button>
          </div>
        </AuthPanel>
      </AuthShell>
    );
  }

  return (
    <AuthShell slider={<AuthSlider />}>
      <div className="animate-in fade-in duration-300">
        <ResetNewPasswordStep
          title="Set a new password"
          description="You opened a secure reset link. Choose a new password for your account."
          onSubmit={(newPassword) => void handleSubmit(newPassword)}
          isSubmitting={completeReset.isPending}
          submitError={submitError}
        />
      </div>
    </AuthShell>
  );
}