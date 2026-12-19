"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { getCookie } from "cookies-next";

import { AUTH_ACCESS_COOKIE } from "@/lib/auth/cookies";

import { useHandleAvailability } from "@/app/signup/request";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AuthBackButton, AuthPanel, AuthProgress } from "../auth-chrome";
import type { AuthData } from "../types";

type HandleStepProps = {
  data: AuthData;
  onChange: (patch: Partial<AuthData>) => void;
  onBack: () => void;
  onContinue: () => void;
  isSubmitting?: boolean;
};

const FALLBACK_TAKEN = new Set(["amara", "dang", "admin"]);

function normalizeHandle(value: string) {
  return value
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, 20);
}

export function HandleStep({
  data,
  onChange,
  onBack,
  onContinue,
  isSubmitting = false,
}: HandleStepProps) {
  const handle = normalizeHandle(data.handle || data.firstName || "");
  const suggestions = React.useMemo(() => {
    const base = normalizeHandle(data.firstName || "sister") || "sister";
    return [`${base}.j`, `${base}.jo`, `${base}_`].map(normalizeHandle);
  }, [data.firstName]);

  const isAuthenticated = Boolean(getCookie(AUTH_ACCESS_COOKIE));
  const availability = useHandleAvailability(handle, isAuthenticated);

  const apiTaken =
    availability.data != null
    && "available" in availability.data
    && availability.data.available === false;

  const taken =
    Boolean(handle)
    && (apiTaken || (!isAuthenticated && FALLBACK_TAKEN.has(handle.replace(/\./g, ""))));

  const available =
    Boolean(handle)
    && !taken
    && (isAuthenticated
      ? availability.data?.available === true
      : !FALLBACK_TAKEN.has(handle.replace(/\./g, "")));

  const checking = isAuthenticated && availability.isFetching;

  React.useEffect(() => {
    if (!data.handle && data.firstName) {
      onChange({ handle: normalizeHandle(data.firstName) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthPanel topLeft={<AuthBackButton onClick={onBack} />}>
      <div className="space-y-8">
        <AuthProgress step="handle" />

        <div className="space-y-3 text-left">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary-50 text-xl text-primary-600">
            @
          </div>
          <h1 className="text-h2 text-neutral-black">
            Pick your handle
          </h1>
          <p className="text-body text-neutral-secondary">
            This is your tag in the community, how sisters find you and mention
            you in Spaces.
          </p>
        </div>

        <div className="space-y-3">
          <div
            className={cn(
              "flex h-12 items-center rounded-[14px] border border-[1px] bg-neutral-white px-4",
              taken
                ? "border-error"
                : available
                  ? "border-primary-500"
                  : "border-neutral-border"
            )}
          >
            <span className="pr-2 text-neutral-placeholder">@</span>
            <input
              value={handle}
              onChange={(e) =>
                onChange({ handle: normalizeHandle(e.target.value) })
              }
              className="h-full w-full bg-transparent text-base text-neutral-black outline-none placeholder:text-neutral-placeholder"
              placeholder="yourhandle"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
          </div>

          {taken ? (
            <div className="space-y-3">
              <p className="text-sm text-error">
                Taken. {suggestions.map((s) => `@${s}`).join(" and ")} are free.
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => onChange({ handle: suggestion })}
                    className="rounded-full bg-primary-50 px-3 py-1.5 text-sm font-medium text-primary-600 hover:bg-primary-100"
                  >
                    @{suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : available ? (
            <p className="flex items-center gap-2 text-sm text-success">
              {checking ? "Checking…" : `Looks good, @${handle} is free.`}
              {!checking ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-bg px-2 py-0.5 text-xs font-medium text-success">
                  <Check className="size-3" />
                  Available
                </span>
              ) : null}
            </p>
          ) : null}
        </div>

        <div className="flex justify-end pt-4">
          <Button
            variant="pill"
            disabled={!available || isSubmitting || checking}
            onClick={onContinue}
          >
            {isSubmitting ? "Saving…" : "→ Continue"}
          </Button>
        </div>
      </div>
    </AuthPanel>
  );
}