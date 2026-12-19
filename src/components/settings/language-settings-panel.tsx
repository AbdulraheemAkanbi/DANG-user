"use client";

import * as React from "react";
import Link from "next/link";

import {
  useMemberSettingsQuery,
  useUpdateMemberSettingsMutation,
} from "@/app/(app)/settings/api-requests/member-settings";
import { Button } from "@/components/ui/button";
import {
  LANGUAGE_API_TO_LABEL,
  LANGUAGE_LABEL_TO_API,
} from "@/lib/users/settings-normalize";
import { SETTINGS_LANGUAGES } from "@/lib/settings-data";
import { handleApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

export function LanguageSettingsPanel() {
  const settingsQuery = useMemberSettingsQuery();
  const updateSettings = useUpdateMemberSettingsMutation();
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState("English (UK)");
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    if (settingsQuery.data) {
      setSelected(
        LANGUAGE_API_TO_LABEL[settingsQuery.data.language] ?? "English (UK)",
      );
    }
  }, [settingsQuery.data]);

  const filtered = SETTINGS_LANGUAGES.filter((l) =>
    l.toLowerCase().includes(query.toLowerCase()),
  );

  async function handleSave() {
    const language = LANGUAGE_LABEL_TO_API[selected] ?? "en";
    try {
      await updateSettings.mutateAsync({ language });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not save language. Try again.",
      });
    }
  }

  return (
    <>
      <h2 className="text-lg font-bold">Language</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        Choose your preferred language for Dang.
      </p>
      {settingsQuery.isPending ? (
        <div className="mt-5 h-40 animate-pulse rounded-xl bg-neutral-surface" />
      ) : (
        <>
          <input
            type="search"
            placeholder="Search languages…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="mt-5 w-full rounded-xl border border-neutral-border px-4 py-3 text-sm"
          />
          <ul className="mt-4 space-y-2">
            {filtered.map((lang) => {
              const active = selected === lang;
              return (
                <li key={lang}>
                  <button
                    type="button"
                    onClick={() => setSelected(lang)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm",
                      active
                        ? "border-primary-200 bg-primary-50 font-semibold text-primary-800"
                        : "border-transparent hover:bg-neutral-surface",
                    )}
                  >
                    <span>{lang}</span>
                    {active ? (
                      <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold text-primary-700">
                        Selected
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <div className="mt-6 flex items-center justify-end gap-3">
        {saved ? (
          <span className="text-sm font-medium text-emerald-600">Saved</span>
        ) : null}
        <Button variant="outline" asChild>
          <Link href="/settings">Cancel</Link>
        </Button>
        <Button
          variant="brand"
          disabled={updateSettings.isPending || settingsQuery.isPending}
          onClick={() => void handleSave()}
        >
          {updateSettings.isPending ? "Saving…" : "Save"}
        </Button>
      </div>
    </>
  );
}