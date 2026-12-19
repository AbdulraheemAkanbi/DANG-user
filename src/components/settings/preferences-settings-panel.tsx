"use client";

import * as React from "react";
import Link from "next/link";

import {
  useMemberSettingsQuery,
  useUpdateMemberSettingsMutation,
} from "@/app/(app)/settings/api-requests/member-settings";
import { Button } from "@/components/ui/button";
import { handleApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import type {
  CheckInReminder,
  ProfileVisibilitySetting,
  WhoCanMessage,
} from "@/types/member-settings";

const VISIBILITY_OPTIONS: {
  value: ProfileVisibilitySetting;
  label: string;
  hint: string;
}[] = [
  {
    value: "ALL_MEMBERS",
    label: "All members",
    hint: "Your profile can appear in Sisters Near You, suggestions and the directory.",
  },
  {
    value: "FOLLOWERS",
    label: "Followers only",
    hint: "Others see limited info; you're hidden from discovery lists.",
  },
];

const REMINDER_OPTIONS: { value: CheckInReminder; label: string }[] = [
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "OFF", label: "Off" },
];

const MESSAGE_OPTIONS: { value: WhoCanMessage; label: string }[] = [
  { value: "EVERYONE", label: "Everyone" },
  { value: "PEOPLE_I_FOLLOW", label: "People I follow" },
  { value: "NOBODY", label: "Nobody" },
];

export function PreferencesSettingsPanel() {
  const settingsQuery = useMemberSettingsQuery();
  const updateSettings = useUpdateMemberSettingsMutation();
  const [saved, setSaved] = React.useState(false);

  const [profileVisibility, setProfileVisibility] =
    React.useState<ProfileVisibilitySetting>("ALL_MEMBERS");
  const [checkInReminder, setCheckInReminder] =
    React.useState<CheckInReminder>("WEEKLY");
  const [whoCanMessage, setWhoCanMessage] =
    React.useState<WhoCanMessage>("EVERYONE");
  const [showOnlineStatus, setShowOnlineStatus] = React.useState(true);
  const [readReceipts, setReadReceipts] = React.useState(true);

  React.useEffect(() => {
    if (!settingsQuery.data) return;
    const s = settingsQuery.data;
    setProfileVisibility(s.profileVisibility);
    setCheckInReminder(s.checkInReminder);
    setWhoCanMessage(s.whoCanMessage);
    setShowOnlineStatus(s.showOnlineStatus);
    setReadReceipts(s.readReceipts);
  }, [settingsQuery.data]);

  async function handleSave() {
    try {
      await updateSettings.mutateAsync({
        profileVisibility,
        checkInReminder,
        whoCanMessage,
        showOnlineStatus,
        readReceipts,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not save preferences. Try again.",
      });
    }
  }

  if (settingsQuery.isPending) {
    return <div className="h-64 animate-pulse rounded-xl bg-neutral-surface" />;
  }

  return (
    <>
      <h2 className="text-lg font-bold">Privacy & messaging</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        Control discovery, check-in reminders and chat preferences.
      </p>

      <fieldset className="mt-6">
        <legend className="text-sm font-bold text-neutral-black">
          Profile visibility
        </legend>
        <ul className="mt-3 space-y-2">
          {VISIBILITY_OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                onClick={() => setProfileVisibility(opt.value)}
                className={cn(
                  "w-full rounded-xl border px-4 py-3 text-left",
                  profileVisibility === opt.value
                    ? "border-primary-200 bg-primary-50"
                    : "border-neutral-border",
                )}
              >
                <p className="text-sm font-semibold">{opt.label}</p>
                <p className="mt-0.5 text-xs text-neutral-secondary">
                  {opt.hint}
                </p>
              </button>
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-sm font-bold text-neutral-black">
          Check-in reminder
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {REMINDER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCheckInReminder(opt.value)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium",
                checkInReminder === opt.value
                  ? "bg-primary-500 text-white"
                  : "border border-neutral-border bg-neutral-white",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-sm font-bold text-neutral-black">
          Who can message you
        </legend>
        <ul className="mt-3 space-y-2">
          {MESSAGE_OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                onClick={() => setWhoCanMessage(opt.value)}
                className={cn(
                  "w-full rounded-xl border px-4 py-3 text-left text-sm font-medium",
                  whoCanMessage === opt.value
                    ? "border-primary-200 bg-primary-50"
                    : "border-neutral-border",
                )}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset className="mt-6 space-y-3">
        <legend className="text-sm font-bold text-neutral-black">
          Chat (saved for when chat launches)
        </legend>
        <ToggleRow
          label="Show when I'm online"
          checked={showOnlineStatus}
          onChange={setShowOnlineStatus}
        />
        <ToggleRow
          label="Read receipts"
          checked={readReceipts}
          onChange={setReadReceipts}
        />
      </fieldset>

      <div className="mt-6 flex items-center justify-end gap-3">
        {saved ? (
          <span className="text-sm font-medium text-emerald-600">Saved</span>
        ) : null}
        <Button variant="outline" asChild>
          <Link href="/settings">Cancel</Link>
        </Button>
        <Button
          variant="brand"
          disabled={updateSettings.isPending}
          onClick={() => void handleSave()}
        >
          {updateSettings.isPending ? "Saving…" : "Save"}
        </Button>
      </div>
    </>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-neutral-border px-4 py-3">
      <span className="text-sm font-medium text-neutral-black">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 rounded border-primary-500"
      />
    </label>
  );
}