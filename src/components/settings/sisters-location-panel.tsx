"use client";

import * as React from "react";
import { Info, MapPin } from "lucide-react";

import {
  useMemberLocationQuery,
  useShareLocationMutation,
  useStopSharingLocationMutation,
} from "@/app/(app)/settings/api-requests/location";
import { Button } from "@/components/ui/button";
import {
  geolocationErrorMessage,
  readBrowserPosition,
} from "@/lib/users/location";
import { getApiErrorMessage, handleApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function SistersLocationPanel() {
  const { data, isPending, isError, error, refetch } = useMemberLocationQuery();
  const shareLocation = useShareLocationMutation();
  const stopSharing = useStopSharingLocationMutation();
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const sharing = data?.sharing ?? false;
  const toggling = busy || shareLocation.isPending || stopSharing.isPending;

  async function enableSharing() {
    setActionError(null);
    setBusy(true);
    try {
      const position = await readBrowserPosition();
      await shareLocation.mutateAsync({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    } catch (err) {
      const geo = geolocationErrorMessage(err);
      if (geo) {
        setActionError(geo);
        toast.error(geo);
      } else {
        handleApiError(err, {
          fallback: "Could not share location.",
          setError: setActionError,
        });
      }
    } finally {
      setBusy(false);
    }
  }

  async function disableSharing() {
    setActionError(null);
    try {
      await stopSharing.mutateAsync();
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not stop sharing location.",
        setError: setActionError,
      });
    }
  }

  return (
    <>
      <h2 className="text-lg font-bold">Sisters Near You location</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        Let Dang use your approximate location so you can discover sisters nearby.
      </p>

      <div className="mt-5 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900">
        <p className="flex items-start gap-2">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            We only store your location after you agree. It is rounded to about
            1&nbsp;km, never shown to other members, and they only see distance
            in whole kilometres.
          </span>
        </p>
      </div>

      {isError ? (
        <p className="mt-4 text-sm text-error">
          {getApiErrorMessage(error, "Could not load location status.")}
          <Button
            variant="outline"
            size="sm"
            className="ml-2 h-8 rounded-full"
            onClick={() => refetch()}
          >
            Retry
          </Button>
        </p>
      ) : null}

      {actionError ? (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {actionError}
        </p>
      ) : null}

      <div className="mt-6 flex items-start justify-between gap-4 rounded-2xl border border-neutral-border p-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-neutral-surface text-primary-600">
          <MapPin className="size-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-neutral-black">Share my location</p>
          <p className="mt-1 text-xs text-neutral-secondary">
            {isPending
              ? "Checking status…"
              : sharing
                ? "On — used for Sisters Near You"
                : "Off — turn on to see sisters nearby"}
          </p>
          {sharing && data?.updatedAt ? (
            <p className="mt-1 text-[11px] text-neutral-placeholder">
              Last updated {new Date(data.updatedAt).toLocaleString()}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={sharing}
          disabled={isPending || toggling}
          onClick={() => {
            if (sharing) void disableSharing();
            else void enableSharing();
          }}
          className={cn(
            "relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50",
            sharing ? "bg-primary-500" : "bg-neutral-border",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 size-6 rounded-full bg-white shadow transition-transform",
              sharing ? "left-[22px]" : "left-0.5",
            )}
          />
        </button>
      </div>

      {sharing ? (
        <Button
          variant="outline"
          className="mt-4 w-full rounded-full sm:w-auto"
          disabled={toggling}
          onClick={() => void enableSharing()}
        >
          {toggling ? "Updating…" : "Update location now"}
        </Button>
      ) : null}
    </>
  );
}