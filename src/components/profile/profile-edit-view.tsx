"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, Plus, Trash2, X } from "lucide-react";

import { useConfirmProfileUploadMutation } from "@/app/(app)/profile/api-requests/uploads";
import {
  useProfileInterestsQuery,
  useUpdateProfileMutation,
} from "@/app/(app)/profile/api-requests/users/profile";
import { useAuthSession } from "@/app/signin/request";
import { MarketingThumbnail } from "@/components/ui/marketing-thumbnail";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  CountrySelect,
  countryIsoFromStored,
} from "@/components/ui/country-select";
import { getCountryByIso } from "@/lib/countries";
import { getApiErrorMessage, handleApiError } from "@/lib/api-error";
import { apiHandle } from "@/lib/users/handle";
import { sessionMemberDisplay } from "@/lib/users/session-display";
import type { ProfileInterest } from "@/types/auth";
import { cn } from "@/lib/utils";

const MAX_LINKS = 5;

function normalizeLink(value: string) {
  const v = value.trim();
  if (!v) return "";
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

const fieldClass =
  "mt-2 w-full rounded-xl border border-neutral-border px-4 py-3 text-sm";

export function ProfileEditView() {
  const router = useRouter();
  const { data: user, isPending: userLoading } = useAuthSession();
  const {
    data: interestOptions = [],
    isPending: interestsLoading,
    isError: interestsError,
    error: interestsQueryError,
    refetch: refetchInterests,
  } = useProfileInterestsQuery();
  const updateProfile = useUpdateProfileMutation();
  const confirmUpload = useConfirmProfileUploadMutation();

  const [displayName, setDisplayName] = React.useState("");
  const [handle, setHandle] = React.useState("");
  const [bio, setBio] = React.useState("");
  const [jobTitle, setJobTitle] = React.useState("");
  const [city, setCity] = React.useState("");
  const [countryIso, setCountryIso] = React.useState("");
  const [industry, setIndustry] = React.useState("");
  const [businessStage, setBusinessStage] = React.useState("");
  const [runsBusiness, setRunsBusiness] = React.useState(false);
  const [links, setLinks] = React.useState<string[]>([""]);
  const [interests, setInterests] = React.useState<ProfileInterest[]>([]);
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(null);
  const [coverPreview, setCoverPreview] = React.useState<string | null>(null);
  const [avatarUploadId, setAvatarUploadId] = React.useState<string | null>(null);
  const [coverUploadId, setCoverUploadId] = React.useState<string | null>(null);
  const [removeAvatar, setRemoveAvatar] = React.useState(false);
  const [removeCover, setRemoveCover] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [hydrated, setHydrated] = React.useState(false);

  const avatarInputRef = React.useRef<HTMLInputElement>(null);
  const coverInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!user || hydrated) return;
    const profile = user.profile;
    setDisplayName(
      profile?.displayName
        ?? `${profile?.firstName ?? ""} ${profile?.lastName ?? ""}`.trim(),
    );
    setHandle((profile?.handle ?? "").replace(/^@/, ""));
    setBio(profile?.bio ?? "");
    setJobTitle(profile?.jobTitle ?? "");
    setCity(profile?.city ?? "");
    setCountryIso(countryIsoFromStored(profile?.country) || "");
    setIndustry(profile?.industry ?? "");
    setBusinessStage(profile?.businessStage ?? "");
    setRunsBusiness(profile?.runsBusiness ?? false);
    const linkList =
      profile?.links?.length
        ? [...profile.links]
        : profile?.websiteUrl
          ? [profile.websiteUrl]
          : [];
    setLinks(linkList.length ? linkList : [""]);
    setAvatarPreview(profile?.avatarUrl ?? null);
    setCoverPreview(profile?.coverImageUrl ?? null);
    setInterests(
      (profile?.interests ?? []).filter(
        (i): i is ProfileInterest => typeof i === "string",
      ),
    );
    setHydrated(true);
  }, [user, hydrated]);

  function toggleInterest(interest: ProfileInterest) {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : prev.length >= 20
          ? prev
          : [...prev, interest],
    );
  }

  async function onPickImage(
    purpose: "AVATAR" | "PROFILE_COVER",
    file: File | undefined,
  ) {
    if (!file) return;
    setError(null);
    try {
      const result = await confirmUpload.mutateAsync({ purpose, file });
      if (purpose === "AVATAR") {
        setAvatarUploadId(result.uploadId);
        setRemoveAvatar(false);
        if (result.fileUrl) setAvatarPreview(result.fileUrl);
      } else {
        setCoverUploadId(result.uploadId);
        setRemoveCover(false);
        if (result.fileUrl) setCoverPreview(result.fileUrl);
      }
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not upload image. Try again.",
        setError,
      });
    }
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

    const normalizedLinks = links
      .map(normalizeLink)
      .filter(Boolean)
      .slice(0, MAX_LINKS);

    const normalizedHandle = apiHandle(handle);
    if (normalizedHandle.length > 0 && normalizedHandle.length < 3) {
      setError("Handle must be at least 3 characters.");
      return;
    }

    const countryName = countryIso
      ? getCountryByIso(countryIso).name
      : "";

    try {
      await updateProfile.mutateAsync({
        displayName: name,
        bio: bio.trim(),
        jobTitle: jobTitle.trim() || undefined,
        city: city.trim() || undefined,
        country: countryName.trim() || undefined,
        industry: industry.trim() || undefined,
        businessStage: businessStage.trim() || undefined,
        runsBusiness,
        interests,
        links: normalizedLinks,
        ...(normalizedHandle.length >= 3 ? { handle: normalizedHandle } : {}),
        ...(avatarUploadId ? { avatarUploadId } : {}),
        ...(coverUploadId ? { coverUploadId } : {}),
        ...(removeAvatar ? { removeAvatar: true } : {}),
        ...(removeCover ? { removeCover: true } : {}),
      });
      setSuccess("Profile updated.");
      setAvatarUploadId(null);
      setCoverUploadId(null);
      setRemoveAvatar(false);
      setRemoveCover(false);
      router.push("/profile");
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not save profile. Try again.",
        setError,
      });
    }
  }

  if (userLoading) {
    return (
      <div className="w-full p-6">
        <div className="h-96 animate-pulse rounded-2xl bg-neutral-surface" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="w-full p-6 text-sm text-neutral-secondary">
        <Link href="/signin" className="font-semibold text-primary-500">
          Sign in
        </Link>{" "}
        to edit your profile.
      </div>
    );
  }

  const display = sessionMemberDisplay(user);
  const saving = updateProfile.isPending;
  const uploading = confirmUpload.isPending;

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      <div className="w-full px-4 pt-4 sm:px-6">
        <EditProfilePageHeader />
        <form onSubmit={handleSubmit} className="mt-4 space-y-6">
          <section className="dang-surface overflow-hidden bg-neutral-white">
            <div className="relative">
              {coverPreview && !removeCover ? (
                <div className="relative h-36 w-full bg-neutral-surface">
                  <Image
                    src={coverPreview}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="480px"
                  />
                </div>
              ) : (
                <MarketingThumbnail
                  seed={`cover-edit-${user.id}`}
                  className="h-36 w-full"
                  sizes="480px"
                />
              )}
              <CoverEditActions
                coverInputRef={coverInputRef}
                uploading={uploading}
                onRemove={() => {
                  setCoverPreview(null);
                  setCoverUploadId(null);
                  setRemoveCover(true);
                }}
              />
            </div>
            <AvatarEditRow
              display={display}
              avatarPreview={removeAvatar ? null : avatarPreview}
              avatarInputRef={avatarInputRef}
              uploading={uploading}
              onRemove={() => {
                setAvatarPreview(null);
                setAvatarUploadId(null);
                setRemoveAvatar(true);
              }}
            />
          </section>

          {error ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {error}
            </p>
          ) : null}
          {success ? (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              {success}
            </p>
          ) : null}

          <div className="dang-surface space-y-4 bg-neutral-white p-5 sm:p-6">
            <label className="block text-sm font-semibold">
              Display name
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="block text-sm font-semibold">
              Handle
              <span className="mt-2 flex items-center gap-1">
                <span className="text-neutral-placeholder">@</span>
                <input
                  value={handle}
                  onChange={(e) =>
                    setHandle(e.target.value.replace(/^@/, "").toLowerCase())
                  }
                  className={cn(fieldClass, "mt-0 flex-1")}
                  placeholder="amara_j"
                />
              </span>
            </label>
            <label className="block text-sm font-semibold">
              Job title
              <input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Founder & CEO"
                className={fieldClass}
              />
            </label>
            <label className="block text-sm font-semibold">
              Bio
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={500}
                placeholder="Tell sisters a little about you…"
                className={fieldClass}
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                City
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lagos"
                  className={fieldClass}
                />
              </label>
              <div className="block text-sm font-semibold">
                Country
                <div className="mt-2">
                  <CountrySelect
                    value={countryIso}
                    onChange={(country) => setCountryIso(country.iso)}
                  />
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Industry
                <input
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="Media"
                  className={fieldClass}
                />
              </label>
              <label className="block text-sm font-semibold">
                Business stage
                <input
                  value={businessStage}
                  onChange={(e) => setBusinessStage(e.target.value)}
                  placeholder="Growth"
                  className={fieldClass}
                />
              </label>
            </div>

            <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
              <input
                type="checkbox"
                checked={runsBusiness}
                onChange={(e) => setRunsBusiness(e.target.checked)}
                className="size-4 rounded border-neutral-border"
              />
              I run a business
            </label>

            <LinksEditor links={links} setLinks={setLinks} />

            <div>
              <span className="block text-sm font-semibold">Interests</span>
              <p className="mt-1 text-xs text-neutral-secondary">
                Same options as Sisters Near You — up to 20.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {interestsLoading ? (
                  <span className="text-xs text-neutral-placeholder">
                    Loading…
                  </span>
                ) : interestsError ? (
                  <button
                    type="button"
                    onClick={() => void refetchInterests()}
                    className="text-xs font-semibold text-primary-500 underline"
                  >
                    {getApiErrorMessage(
                      interestsQueryError,
                      "Could not load interests.",
                    )}{" "}
                    — Retry
                  </button>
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

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" type="button" asChild>
              <Link href="/profile">Cancel</Link>
            </Button>
            <Button variant="brand" type="submit" disabled={saving || uploading}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </div>

      <input
        ref={avatarInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) =>
          void onPickImage("AVATAR", e.target.files?.[0])
        }
      />
      <input
        ref={coverInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) =>
          void onPickImage("PROFILE_COVER", e.target.files?.[0])
        }
      />
    </div>
  );
}

function EditProfilePageHeader() {
  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" size="icon-sm" type="button" asChild>
        <Link href="/profile" aria-label="Back to profile">
          <X className="size-4" />
        </Link>
      </Button>
      <div>
        <h1 className="text-lg font-bold text-neutral-black">Edit profile</h1>
        <p className="text-sm text-neutral-secondary">
          Photo, cover, and public details
        </p>
      </div>
    </div>
  );
}

function CoverEditActions({
  coverInputRef,
  uploading,
  onRemove,
}: {
  coverInputRef: React.RefObject<HTMLInputElement | null>;
  uploading: boolean;
  onRemove: () => void;
}) {
  return (
    <div className="absolute right-3 top-3 flex gap-2">
      <Button
        type="button"
        size="icon-sm"
        variant="outline"
        disabled={uploading}
        className="rounded-full border-white/40 bg-black/40 text-white hover:bg-black/55"
        onClick={() => coverInputRef.current?.click()}
        aria-label="Change cover"
      >
        <Camera className="size-4" />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="outline"
        className="rounded-full border-white/40 bg-black/40 text-white hover:bg-black/55"
        onClick={onRemove}
        aria-label="Remove cover"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}

function AvatarEditRow({
  display,
  avatarPreview,
  avatarInputRef,
  uploading,
  onRemove,
}: {
  display: ReturnType<typeof sessionMemberDisplay>;
  avatarPreview: string | null;
  avatarInputRef: React.RefObject<HTMLInputElement | null>;
  uploading: boolean;
  onRemove: () => void;
}) {
  return (
    <div className="relative px-5 pb-4 pt-2">
      <div className="relative -mt-12 inline-block">
        <Avatar
          initials={display.initials}
          src={avatarPreview ?? display.avatarUrl}
          size="xl"
          className="size-24 border-4 border-neutral-white text-xl"
        />
        <div className="absolute -bottom-1 -right-1 flex gap-1">
          <Button
            type="button"
            size="icon-sm"
            variant="outline"
            disabled={uploading}
            className="rounded-full bg-neutral-white"
            onClick={() => avatarInputRef.current?.click()}
            aria-label="Change photo"
          >
            <Camera className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="outline"
            className="rounded-full bg-neutral-white"
            onClick={onRemove}
            aria-label="Remove photo"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function LinksEditor({
  links,
  setLinks,
}: {
  links: string[];
  setLinks: React.Dispatch<React.SetStateAction<string[]>>;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">Links</span>
        {links.length < MAX_LINKS ? (
          <button
            type="button"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary-500"
            onClick={() => setLinks((prev) => [...prev, ""])}
          >
            <Plus className="size-3.5" />
            Add link
          </button>
        ) : null}
      </div>
      <p className="mt-1 text-xs text-neutral-secondary">
        Up to {MAX_LINKS} https links, shown on your profile.
      </p>
      <ul className="mt-3 space-y-2">
        {links.map((link, index) => (
          <li key={index} className="flex gap-2">
            <input
              value={link}
              onChange={(e) =>
                setLinks((prev) =>
                  prev.map((item, i) => (i === index ? e.target.value : item)),
                )
              }
              placeholder="https://yoursite.com"
              className={cn(fieldClass, "mt-0 flex-1")}
            />
            {links.length > 1 ? (
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Remove link"
                onClick={() =>
                  setLinks((prev) => prev.filter((_, i) => i !== index))
                }
              >
                <Trash2 className="size-4" />
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}