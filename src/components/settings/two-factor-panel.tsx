"use client";

import * as React from "react";
import Link from "next/link";
import { Copy, Smartphone } from "lucide-react";
import {
  useDisableTwoFactorMutation,
  useEnableTwoFactorMutation,
  useRegenerateBackupCodesMutation,
  useStartTwoFactorSetupMutation,
  useTwoFactorStatusQuery,
  type TwoFactorMethod,
  type TwoFactorSetupResult,
} from "@/app/(app)/settings/api-requests/two-factor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { getApiErrorMessage, handleApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

type PanelMode =
  | "overview"
  | "choose-method"
  | "setup-app"
  | "verify-enable"
  | "backup-codes"
  | "disable"
  | "regenerate";

function methodLabel(method: TwoFactorMethod | null) {
  if (method === "APP") return "Authenticator app";
  if (method === "SMS") return "Text message (SMS)";
  return "Two-step sign-in";
}

export function TwoFactorPanel() {
  const { data: status, isPending, isError, error, refetch } =
    useTwoFactorStatusQuery();

  const startSetup = useStartTwoFactorSetupMutation();
  const enable2fa = useEnableTwoFactorMutation();
  const disable2fa = useDisableTwoFactorMutation();
  const regenerate = useRegenerateBackupCodesMutation();

  const [mode, setMode] = React.useState<PanelMode>("overview");
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [setupMethod, setSetupMethod] = React.useState<TwoFactorMethod>("APP");
  const [setupResult, setSetupResult] =
    React.useState<TwoFactorSetupResult | null>(null);
  const [verifyCode, setVerifyCode] = React.useState("");
  const [backupCodes, setBackupCodes] = React.useState<string[]>([]);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (status?.enabled) {
      setMode("overview");
    }
  }, [status?.enabled]);

  function resetWizard() {
    setCurrentPassword("");
    setSetupResult(null);
    setVerifyCode("");
    setFormError(null);
    setMode(status?.enabled ? "overview" : "choose-method");
  }

  async function handleStartSetup(method: TwoFactorMethod) {
    setFormError(null);
    setSetupMethod(method);
    if (!currentPassword.trim()) {
      setFormError("Enter your current password to continue.");
      return;
    }
    try {
      const result = await startSetup.mutateAsync({
        method,
        currentPassword,
      });
      setSetupResult(result);
      setMode(method === "APP" ? "setup-app" : "verify-enable");
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not start two-factor setup. Try again.",
        setError: setFormError,
      });
    }
  }

  async function handleEnable() {
    setFormError(null);
    if (verifyCode.replace(/\D/g, "").length !== 6) {
      setFormError("Enter the 6-digit code from your app or SMS.");
      return;
    }
    try {
      const result = await enable2fa.mutateAsync({
        code: verifyCode.replace(/\D/g, "").slice(0, 6),
      });
      setBackupCodes(result.backupCodes);
      setMode("backup-codes");
      setVerifyCode("");
      setCurrentPassword("");
    } catch (err) {
      handleApiError(err, {
        fallback: "That code didn’t work. Check it and try again.",
        setError: setFormError,
      });
    }
  }

  async function handleDisable() {
    setFormError(null);
    if (!currentPassword.trim()) {
      setFormError("Enter your current password.");
      return;
    }
    try {
      await disable2fa.mutateAsync({ currentPassword });
      setCurrentPassword("");
      setMode("overview");
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not turn off two-factor sign-in.",
        setError: setFormError,
      });
    }
  }

  async function handleRegenerate() {
    setFormError(null);
    if (!currentPassword.trim()) {
      setFormError("Enter your current password.");
      return;
    }
    try {
      const result = await regenerate.mutateAsync({ currentPassword });
      setBackupCodes(result.backupCodes);
      setCurrentPassword("");
      setMode("backup-codes");
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not create new backup codes.",
        setError: setFormError,
      });
    }
  }

  async function copyBackupCodes() {
    if (!backupCodes.length) return;
    try {
      await navigator.clipboard.writeText(backupCodes.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setFormError("Could not copy to clipboard.");
    }
  }

  if (isPending && !status) {
    return (
      <div className="h-40 animate-pulse rounded-xl bg-neutral-surface" />
    );
  }

  if (isError) {
    return (
      <>
        <h2 className="text-lg font-bold">Two-Factor Authentication</h2>
        <p className="mt-4 text-sm text-error">
          {getApiErrorMessage(error, "Could not load two-factor settings.")}{" "}
          <button
            type="button"
            onClick={() => void refetch()}
            className="font-semibold text-primary-500 underline"
          >
            Retry
          </button>
        </p>
      </>
    );
  }

  const enabled = status?.enabled ?? false;

  if (mode === "backup-codes") {
    return (
      <>
        <h2 className="text-lg font-bold">Save your backup codes</h2>
        <p className="mt-1 text-sm text-neutral-secondary">
          Each code works once if you lose access to your phone or authenticator.
          We only show these once — store them somewhere safe.
        </p>
        {formError ? (
          <p className="mt-4 text-sm text-error">{formError}</p>
        ) : null}
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {backupCodes.map((code) => (
            <li
              key={code}
              className="rounded-lg border border-neutral-border bg-neutral-surface px-3 py-2 font-mono text-sm"
            >
              {code}
            </li>
          ))}
        </ul>
        {backupCodes.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-secondary">
            Backup codes were issued — check your API response if this list is
            empty.
          </p>
        ) : null}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={() => void copyBackupCodes()}
            disabled={!backupCodes.length}
          >
            <Copy className="mr-2 size-4" />
            {copied ? "Copied" : "Copy all"}
          </Button>
          <Button type="button" onClick={() => setMode("overview")}>
            Done
          </Button>
        </div>
      </>
    );
  }

  if (mode === "choose-method") {
    return (
      <>
        <h2 className="text-lg font-bold">Turn on two-factor authentication</h2>
        <p className="mt-1 text-sm text-neutral-secondary">
          You&apos;ll need a code from an authenticator app or SMS when signing in.
        </p>
        {formError ? (
          <p className="mt-4 text-sm text-error">{formError}</p>
        ) : null}
        <div className="mt-5 space-y-4">
          <PasswordInput
            label="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => void handleStartSetup("APP")}
              disabled={startSetup.isPending}
              className={cn(
                "rounded-xl border p-4 text-left transition-colors",
                setupMethod === "APP"
                  ? "border-primary-300 bg-primary-50"
                  : "border-neutral-border hover:border-primary-200",
              )}
              onFocus={() => setSetupMethod("APP")}
            >
              <Smartphone className="mb-2 size-5 text-primary-500" />
              <p className="text-sm font-semibold">Authenticator app</p>
              <p className="mt-1 text-xs text-neutral-secondary">
                Google Authenticator, Authy, 1Password, etc.
              </p>
            </button>
            <button
              type="button"
              onClick={() => void handleStartSetup("SMS")}
              disabled={startSetup.isPending}
              className={cn(
                "rounded-xl border p-4 text-left transition-colors",
                setupMethod === "SMS"
                  ? "border-primary-300 bg-primary-50"
                  : "border-neutral-border hover:border-primary-200",
              )}
              onFocus={() => setSetupMethod("SMS")}
            >
              <p className="text-lg" aria-hidden>
                💬
              </p>
              <p className="text-sm font-semibold">Text message (SMS)</p>
              <p className="mt-1 text-xs text-neutral-secondary">
                Codes sent to your verified phone number.
              </p>
            </button>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={resetWizard}>
            Cancel
          </Button>
        </div>
      </>
    );
  }

  if (mode === "setup-app" && setupResult) {
    return (
      <>
        <h2 className="text-lg font-bold">Scan or enter your key</h2>
        <p className="mt-1 text-sm text-neutral-secondary">
          Add Dang to your authenticator app, then enter the 6-digit code it
          shows.
        </p>
        {setupResult.otpauthUri ? (
          <p className="mt-4 break-all rounded-xl border border-neutral-border bg-neutral-surface p-3 text-xs">
            <a
              href={setupResult.otpauthUri}
              className="font-semibold text-primary-500 underline"
            >
              Open setup link on this device
            </a>
          </p>
        ) : null}
        {setupResult.secret ? (
          <div className="mt-4 rounded-xl border border-neutral-border px-4 py-3">
            <p className="text-xs font-semibold uppercase text-neutral-placeholder">
              Manual entry key
            </p>
            <p className="mt-1 break-all font-mono text-sm">{setupResult.secret}</p>
          </div>
        ) : null}
        {formError ? (
          <p className="mt-4 text-sm text-error">{formError}</p>
        ) : null}
        <VerifyCodeBlock
          code={verifyCode}
          onCodeChange={setVerifyCode}
          onSubmit={() => void handleEnable()}
          isSubmitting={enable2fa.isPending}
          label="Code from authenticator app"
        />
        <StepBackButton onBack={() => setMode("choose-method")} />
      </>
    );
  }

  if (mode === "verify-enable") {
    return (
      <>
        <h2 className="text-lg font-bold">Enter your SMS code</h2>
        <p className="mt-1 text-sm text-neutral-secondary">
          {setupResult?.message
            ?? "We sent a 6-digit code to your verified phone number."}
        </p>
        {formError ? (
          <p className="mt-4 text-sm text-error">{formError}</p>
        ) : null}
        <VerifyCodeBlock
          code={verifyCode}
          onCodeChange={setVerifyCode}
          onSubmit={() => void handleEnable()}
          isSubmitting={enable2fa.isPending}
          label="SMS code"
        />
        <StepBackButton onBack={() => setMode("choose-method")} />
      </>
    );
  }

  if (mode === "disable") {
    return (
      <>
        <h2 className="text-lg font-bold">Turn off two-factor authentication</h2>
        <p className="mt-1 text-sm text-neutral-secondary">
          This signs you out on your other devices. You can turn it on again
          anytime.
        </p>
        {formError ? (
          <p className="mt-4 text-sm text-error">{formError}</p>
        ) : null}
        <div className="mt-5">
          <PasswordInput
            label="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => setMode("overview")}>
            Cancel
          </Button>
          <Button
            type="button"
            className="bg-rose-600 text-white hover:bg-rose-700"
            disabled={disable2fa.isPending}
            onClick={() => void handleDisable()}
          >
            {disable2fa.isPending ? "Turning off…" : "Turn off 2FA"}
          </Button>
        </div>
      </>
    );
  }

  if (mode === "regenerate") {
    return (
      <>
        <h2 className="text-lg font-bold">New backup codes</h2>
        <p className="mt-1 text-sm text-neutral-secondary">
          Your old backup codes will stop working immediately.
        </p>
        {formError ? (
          <p className="mt-4 text-sm text-error">{formError}</p>
        ) : null}
        <div className="mt-5">
          <PasswordInput
            label="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => setMode("overview")}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={regenerate.isPending}
            onClick={() => void handleRegenerate()}
          >
            {regenerate.isPending ? "Creating…" : "Generate codes"}
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <h2 className="text-lg font-bold">Two-Factor Authentication</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        Add an extra layer of security when signing in.
      </p>

      <div
        className={cn(
          "mt-5 rounded-xl border px-4 py-3",
          enabled
            ? "border-emerald-200 bg-emerald-50"
            : "border-amber-200 bg-amber-50",
        )}
      >
        <p className="text-sm font-semibold">
          {enabled ? "On" : "Off"}
          {enabled && status?.method
            ? ` · ${methodLabel(status.method)}`
            : null}
        </p>
        {enabled && status?.backupCodesRemaining != null ? (
          <p className="mt-1 text-xs text-neutral-secondary">
            {status.backupCodesRemaining} backup codes remaining
          </p>
        ) : null}
      </div>

      {!enabled ? (
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="outline" asChild>
            <Link href="/settings">Cancel</Link>
          </Button>
          <Button type="button" onClick={() => setMode("choose-method")}>
            Turn on 2FA
          </Button>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button type="button" variant="outline" onClick={() => setMode("regenerate")}>
            New backup codes
          </Button>
          <Button
            type="button"
            variant="outline"
            className="border-rose-200 text-rose-600 hover:bg-rose-50"
            onClick={() => setMode("disable")}
          >
            Turn off 2FA
          </Button>
          <Button variant="outline" asChild>
            <Link href="/settings">Back to settings</Link>
          </Button>
        </div>
      )}
    </>
  );
}

function VerifyCodeBlock({
  code,
  onCodeChange,
  onSubmit,
  isSubmitting,
  label,
}: {
  code: string;
  onCodeChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  label: string;
}) {
  return (
    <div className="mt-5 space-y-4">
      <Input
        label={label}
        inputMode="numeric"
        maxLength={6}
        value={code}
        onChange={(e) => onCodeChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        placeholder="123456"
        autoComplete="one-time-code"
      />
      <Button
        type="button"
        className="w-full sm:w-auto"
        disabled={isSubmitting || code.length !== 6}
        onClick={onSubmit}
      >
        {isSubmitting ? "Verifying…" : "Verify and turn on"}
      </Button>
    </div>
  );
}

function StepBackButton({ onBack }: { onBack: () => void }) {
  return (
    <Button type="button" variant="ghost" className="mt-2" onClick={onBack}>
      Back
    </Button>
  );
}