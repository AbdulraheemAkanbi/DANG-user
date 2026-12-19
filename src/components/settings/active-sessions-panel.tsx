"use client";

import * as React from "react";
import Link from "next/link";
import {
  useActiveSessionsQuery,
  useRevokeOtherSessionsMutation,
  useRevokeSessionMutation,
} from "@/app/(app)/settings/api-requests/sessions";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage, handleApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

export function ActiveSessionsPanel() {
  const { data: sessions = [], isPending, isError, error, refetch } =
    useActiveSessionsQuery();
  const revokeSession = useRevokeSessionMutation();
  const revokeOthers = useRevokeOtherSessionsMutation();
  const [actionError, setActionError] = React.useState<string | null>(null);

  const hasOthers = sessions.some((s) => !s.isCurrent);

  async function handleRevokeSession(sessionId: string) {
    setActionError(null);
    try {
      await revokeSession.mutateAsync(sessionId);
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not sign out that device.",
        setError: setActionError,
      });
    }
  }

  async function handleRevokeOthers() {
    setActionError(null);
    try {
      await revokeOthers.mutateAsync();
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not sign out your other devices.",
        setError: setActionError,
      });
    }
  }

  return (
    <>
      <h2 className="text-lg font-bold">Active Sessions</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        Manage devices that are currently signed in to your account.
      </p>

      {isError ? (
        <p className="mt-4 text-sm text-error">
          {getApiErrorMessage(error, "Could not load sessions.")}{" "}
          <button
            type="button"
            onClick={() => void refetch()}
            className="font-semibold text-primary-500 underline"
          >
            Retry
          </button>
        </p>
      ) : null}
      {actionError ? (
        <p className="mt-4 text-sm text-error">{actionError}</p>
      ) : null}

      <ul className="mt-5 space-y-3">
        {isPending
          ? [1, 2, 3].map((i) => (
              <li
                key={i}
                className="h-[72px] animate-pulse rounded-xl border border-neutral-border bg-neutral-surface"
              />
            ))
          : sessions.length === 0
            ? (
                <li className="rounded-xl border border-dashed border-neutral-border px-4 py-8 text-center text-sm text-neutral-secondary">
                  No active sessions found.
                </li>
              )
            : sessions.map((session) => (
                <li
                  key={session.id}
                  className={cn(
                    "rounded-xl border px-4 py-3",
                    session.isCurrent
                      ? "border-primary-200 bg-primary-50"
                      : "border-neutral-border",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{session.title}</p>
                      <p className="text-xs text-neutral-secondary">
                        {session.meta}
                      </p>
                      {session.isCurrent ? (
                        <p className="mt-1 text-xs font-semibold text-emerald-600">
                          This device
                        </p>
                      ) : null}
                    </div>
                    {session.isCurrent ? null : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-rose-200 text-rose-600 hover:bg-rose-50"
                        disabled={revokeSession.isPending}
                        onClick={() => void handleRevokeSession(session.id)}
                      >
                        Sign out
                      </Button>
                    )}
                  </div>
                </li>
              ))}
      </ul>

      <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
        Don&apos;t recognise a device? Sign it out and change your password right
        away.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          type="button"
          variant="outline"
          className="w-full border-rose-200 text-rose-600 hover:bg-rose-50 sm:w-auto"
          disabled={!hasOthers || revokeOthers.isPending || isPending}
          onClick={() => void handleRevokeOthers()}
        >
          {revokeOthers.isPending
            ? "Signing out others…"
            : "Sign out on all other devices"}
        </Button>
        <Button variant="outline" asChild className="w-full sm:w-auto">
          <Link href="/settings">Back to settings</Link>
        </Button>
      </div>
    </>
  );
}