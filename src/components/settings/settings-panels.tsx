"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Download,
  Info,
  Trash2,
} from "lucide-react";

import { ActiveSessionsPanel } from "@/components/settings/active-sessions-panel";
import { ChangeEmailPanel } from "@/components/settings/change-email-panel";
import { ChangePasswordPanel } from "@/components/settings/change-password-panel";
import { TwoFactorPanel } from "@/components/settings/two-factor-panel";
import { ChangePhonePanel } from "@/components/settings/change-phone-panel";
import { BlockedAccountsPanel } from "@/components/settings/blocked-accounts-panel";
import { LanguageSettingsPanel } from "@/components/settings/language-settings-panel";
import { PreferencesSettingsPanel } from "@/components/settings/preferences-settings-panel";
import { MembershipBillingPanel } from "@/components/settings/membership-billing-panel";
import { SistersLocationPanel } from "@/components/settings/sisters-location-panel";
import { Button } from "@/components/ui/button";
import {
  DELETE_REASONS,
  EXPORT_DATA_ROWS,
  type DeleteAccountStep,
  type SettingsSection,
} from "@/lib/settings-data";
import { cn } from "@/lib/utils";

function RedirectToProfileEdit() {
  const router = useRouter();
  React.useEffect(() => {
    router.replace("/profile/edit");
  }, [router]);
  return (
    <p className="text-sm text-neutral-secondary">Opening edit profile…</p>
  );
}

export function SettingsPanel({
  section,
  deleteStep,
}: {
  section: SettingsSection;
  deleteStep: DeleteAccountStep;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  switch (section) {
    case "profile":
      return <RedirectToProfileEdit />;
    case "password":
      return <ChangePasswordPanel />;
    case "phone":
      return <ChangePhonePanel />;
    case "email":
      return <ChangeEmailPanel />;
    case "language":
      return <LanguageSettingsPanel />;
    case "preferences":
      return <PreferencesSettingsPanel />;
    case "two-factor":
      return <TwoFactorPanel />;
    case "sessions":
      return <ActiveSessionsPanel />;
    case "sisters-location":
      return <SistersLocationPanel />;
    case "subscription":
      return <MembershipBillingPanel />;
    case "blocked":
      return <BlockedAccountsPanel />;
    case "export":
      return <ExportPanel />;
    case "delete-account":
      return (
        <DeleteAccountPanel
          step={deleteStep}
          onProceedToReason={() => {
            const next = new URLSearchParams(searchParams.toString());
            next.set("section", "delete-account");
            next.set("step", "reason");
            router.push(`/settings?${next.toString()}`);
          }}
          onBackToConfirm={() => {
            const next = new URLSearchParams(searchParams.toString());
            next.set("section", "delete-account");
            next.set("step", "confirm");
            router.push(`/settings?${next.toString()}`);
          }}
        />
      );
    default:
      return null;
  }
}


function ExportPanel() {
  return (
    <>
      <h2 className="text-lg font-bold">Export My Data</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        Download a copy of your information from Dang.
      </p>
      <p className="mt-4 flex gap-2 rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-primary-800">
        <Info className="size-4 shrink-0" />
        Your right to data portability: you can request a copy of your data at
        any time. We&apos;ll email a secure download link within 24 hours.
      </p>
      <ul className="mt-5 space-y-2">
        {EXPORT_DATA_ROWS.map((row) => (
          <li
            key={row.id}
            className="flex items-start gap-3 rounded-xl border border-neutral-border px-3 py-3"
          >
            <input
              type="checkbox"
              defaultChecked={row.defaultChecked}
              className="mt-1"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{row.label}</p>
              <p className="text-xs text-neutral-secondary">{row.hint}</p>
            </div>
            <span className="text-xs text-neutral-placeholder">{row.size}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm font-semibold">File format</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {[
          { id: "json", label: "JSON", hint: "Best for developers", active: true },
          { id: "csv", label: "CSV", hint: "Opens in spreadsheets" },
          { id: "pdf", label: "PDF", hint: "Easy to read" },
        ].map((f) => (
          <label
            key={f.id}
            className={cn(
              "cursor-pointer rounded-xl border px-3 py-3 text-sm",
              f.active
                ? "border-primary-400 bg-primary-50"
                : "border-neutral-border"
            )}
          >
            <input
              type="radio"
              name="format"
              defaultChecked={f.active}
              className="sr-only"
            />
            <p className="font-semibold">{f.label}</p>
            <p className="text-xs text-neutral-secondary">{f.hint}</p>
          </label>
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="brand" className="gap-2">
          <Download className="size-4" />
          Export Selected · 4.4 MB
        </Button>
        <span className="text-xs text-neutral-secondary">Last export: never</span>
      </div>
    </>
  );
}

const DELETED_ITEMS = [
  "Your profile and personal information",
  "Your posts, comments, and activity",
  "Your business card and directory listing",
  "Event registrations and attendance history",
  "Any saved content or subscriptions",
  "Messages and connections",
] as const;

function DeleteAccountPanel({
  step,
  onProceedToReason,
  onBackToConfirm,
}: {
  step: DeleteAccountStep;
  onProceedToReason: () => void;
  onBackToConfirm: () => void;
}) {
  const [reason, setReason] = React.useState("Account issues");
  const [understood, setUnderstood] = React.useState(false);

  if (step === "reason") {
    return (
      <>
        <h2 className="text-lg font-bold">Before you go…</h2>
        <p className="mt-1 text-sm text-neutral-secondary">
          Tell us why you&apos;re leaving. Your feedback helps us make Dang better
          for everyone.
        </p>
        <ul className="mt-5 space-y-2">
          {DELETE_REASONS.map((r) => (
            <li key={r}>
              <button
                type="button"
                onClick={() => setReason(r)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm",
                  reason === r
                    ? "border-primary-300 bg-primary-50"
                    : "border-neutral-border"
                )}
              >
                <span
                  className={cn(
                    "size-4 rounded-full border-2",
                    reason === r
                      ? "border-primary-500 bg-primary-500"
                      : "border-neutral-border"
                  )}
                />
                {r}
              </button>
            </li>
          ))}
        </ul>
        <label className="mt-4 block text-sm font-semibold">
          Describe the issue in detail (optional)
          <textarea
            rows={4}
            placeholder="I couldn't change my username after linking my business…"
            className="mt-2 w-full rounded-xl border border-neutral-border px-4 py-3 text-sm"
          />
        </label>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button className="flex-1 bg-rose-500 hover:bg-rose-600">
            Continue
          </Button>
          <Button
            variant="outline"
            type="button"
            className="flex-1"
            onClick={onBackToConfirm}
          >
            Cancel
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <h2 className="text-lg font-bold text-neutral-black">Delete Account</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        We&apos;re sorry to see you go. Please read this carefully before
        continuing.
      </p>
      <div className="mt-5 flex gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm leading-relaxed text-rose-900">
        <AlertCircle
          className="size-5 shrink-0 text-rose-600"
          strokeWidth={1.75}
        />
        <p>
          <span className="font-semibold">This action is permanent.</span>{" "}
          Deleting your account cannot be undone. Once your account is deleted,
          you will lose access to your profile, posts, comments, event
          registrations, business card and subscription benefits.
        </p>
      </div>
      <p className="mt-6 text-sm font-semibold text-neutral-black">
        What will be deleted
      </p>
      <ul className="mt-3 space-y-2">
        {DELETED_ITEMS.map((item) => (
          <li
            key={item}
            className="flex items-center gap-3 rounded-xl bg-neutral-surface px-4 py-3 text-sm text-neutral-dark"
          >
            <span
              className="flex size-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xs font-bold text-rose-600"
              aria-hidden
            >
              ×
            </span>
            {item}
          </li>
        ))}
      </ul>
      <p className="mt-5 flex gap-2.5 rounded-xl bg-primary-50 px-4 py-3 text-sm leading-snug text-primary-900">
        <Info className="size-4 shrink-0 text-primary-600" strokeWidth={1.75} />
        <span>
          Just need a break? You can pause notifications or archive your
          business card instead.
        </span>
      </p>
      <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm text-neutral-dark">
        <input
          type="checkbox"
          checked={understood}
          onChange={(e) => setUnderstood(e.target.checked)}
          className="mt-0.5 size-4 shrink-0 rounded border-neutral-border"
        />
        I understand that deleting my account is permanent.
      </label>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          className="flex-1 gap-2 bg-rose-500 hover:bg-rose-600"
          disabled={!understood}
          onClick={onProceedToReason}
        >
          <Trash2 className="size-4" strokeWidth={1.75} />
          Yes, Delete My Account
        </Button>
        <Button variant="outline" className="flex-1" asChild>
          <Link href="/settings">Cancel</Link>
        </Button>
      </div>
    </>
  );
}
