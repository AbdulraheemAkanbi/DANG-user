"use client";

import * as React from "react";
import Link from "next/link";
import {
  useProfileInterestsQuery,
  useUpdateProfileMutation,
} from "@/app/(app)/profile/api-requests/users/profile";
import { useAuthSession } from "@/app/signin/request";
import { Button } from "@/components/ui/button";
import type { ProfileInterest } from "@/types/auth";
import { getApiErrorMessage, handleApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

export function EditProfilePanel() {
  const { data: user, isPending: userLoading } = useAuthSession();
  const {
    data: interestOptions = [],
    isPending: interestsLoading,
    isError: interestsError,
    error: interestsQueryError,
    refetch: refetchInterests,
  } = useProfileInterestsQuery();
  const updateProfile = useUpdateProfileMutation();

  const [displayName, setDisplayName] = React.useState("");
  const [bio, setBio] = React.useState("");
  const [websiteUrl, setWebsiteUrl] = React.useState("");
  const [interests, setInterests] = React.useState<ProfileInterest[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    if (!user || hydrated) return;
    const profile = user.profile;
    setDisplayName(
      profile?.displayName
        ?? `${profile?.firstName ?? ""} ${profile?.lastName ?? ""}`.trim(),
    );
    setBio(profile?.bio ?? "");
    setWebsiteUrl(profile?.websiteUrl ?? "");
    const optionSet = new Set(interestOptions);
    const saved = (profile?.interests ?? []).filter(
      (i): i is ProfileInterest =>
        typeof i === "string" && optionSet.has(i),
    );
    setInterests(saved);
    setHydrated(true);
  }, [user, hydrated, interestOptions]);

  React.useEffect(() => {
    if (!user?.profile?.interests || interestOptions.length === 0) return;
    setInterests((prev) => {
      if (prev.length > 0) return prev;
      const optionSet = new Set(interestOptions);
      return user.profile!.interests!.filter(
        (i): i is ProfileInterest =>
          typeof i === "string" && optionSet.has(i),
      );
    });
  }, [user, interestOptions]);

  function toggleInterest(interest: ProfileInterest) {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : prev.length >= 20
          ? prev
          : [...prev, interest],
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const name = displayName.trim();
    if (name.length < 2) {
      setError("Display name must be at least 2 characters.");
      return;
    }

    const website = websiteUrl.trim();
    const links = website ? [website] : [];

    try {
      await updateProfile.mutateAsync({
        displayName: name,
        bio: bio.trim(),
        websiteUrl: website || undefined,
        links: links.length ? links : undefined,
        interests,
      });
      setSuccess("Profile updated.");
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not save profile. Try again.",
        setError: setError,
      });
    }
  }

  if (userLoading) {
    return (
      <div className="mt-5 h-40 animate-pulse rounded-2xl bg-neutral-surface" />
    );
  }

  if (!user) {
    return (
      <p className="mt-4 text-sm text-neutral-secondary">
        Sign in to edit your profile.
      </p>
    );
  }

  const saving = updateProfile.isPending;

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="text-lg font-bold">Edit Profile</h2>
      <p className="mt-1 text-sm text-neutral-secondary">
        Update your public name, bio, and links.
      </p>

      {error ? (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </p>
      ) : null}
      {success ? (
        <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {success}
        </p>
      ) : null}

      <div className="mt-5 space-y-4">
        <label className="block text-sm font-semibold">
          Display name
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-2 w-full rounded-xl border border-neutral-border px-4 py-3 text-sm"
          />
        </label>
        <label className="block text-sm font-semibold">
          Bio
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell sisters a little about you…"
            className="mt-2 w-full rounded-xl border border-neutral-border px-4 py-3 text-sm"
          />
        </label>
        <label className="block text-sm font-semibold">
          Website or link
          <input
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://yoursite.com"
            className="mt-2 w-full rounded-xl border border-neutral-border px-4 py-3 text-sm"
          />
        </label>

        <div>
          <span className="block text-sm font-semibold">Interests</span>
          <p className="mt-1 text-xs text-neutral-secondary">
            Same chips as Sisters Near You — pick up to 20.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {interestsLoading ? (
              <span className="text-xs text-neutral-placeholder">Loading…</span>
            ) : interestsError ? (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-error">
                  {getApiErrorMessage(
                    interestsQueryError,
                    "Could not load interests.",
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => void refetchInterests()}
                  className="font-semibold text-primary-500 underline"
                >
                  Retry
                </button>
              </div>
            ) : interestOptions.length === 0 ? (
              <span className="text-xs text-neutral-secondary">
                No interest options returned from the server.
              </span>
            ) : (
              interestOptions.map((interest) => {
                const active = interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-primary-500 text-white"
                        : "border border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface",
                    )}
                  >
                    {interest}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" type="button" asChild>
          <Link href="/profile">Cancel</Link>
        </Button>
        <Button variant="brand" type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}