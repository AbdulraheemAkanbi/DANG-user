"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, FlaskConical } from "lucide-react";
import Link from "next/link";
import { useApplyTesterMutation } from "@/app/(app)/lifestyle/api-requests/perks";
import { handleApiError } from "@/lib/api-error";
import { useLifestyleCatalog } from "@/lib/perks/use-lifestyle-catalog";
import { skinTypeLabelFromId } from "@/lib/perks/normalize";
import { LifestylePageHeader } from "@/components/lifestyle/lifestyle-shared";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  SKIN_TYPES,
  TESTER_INTERESTS,
  type SkinTypeId,
  type TesterInterest,
} from "@/lib/lifestyle-data";
import { cn } from "@/lib/utils";

export function LifestyleTesterApplyView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dropIdParam = searchParams.get("dropId");
  const { featured } = useLifestyleCatalog();
  const dropId = dropIdParam ?? featured?.id ?? null;

  const apply = useApplyTesterMutation();
  const [interests, setInterests] = React.useState<TesterInterest[]>([
    "Skincare",
    "Body care",
  ]);
  const [skinType, setSkinType] = React.useState<SkinTypeId | "">("");
  const [skinOpen, setSkinOpen] = React.useState(false);
  const [address, setAddress] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [touched, setTouched] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const skinError = touched && !skinType;
  const addressError = touched && !address.trim();
  const canSubmit = Boolean(dropId) && skinType && address.trim() && interests.length > 0;

  function toggleInterest(interest: TesterInterest) {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest],
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    setFormError(null);
    if (!dropId || !skinType || !address.trim() || interests.length === 0) return;

    const motivation = notes.trim();
    try {
      await apply.mutateAsync({
        dropId,
        interests: [...interests],
        skinType: skinTypeLabelFromId(skinType),
        deliveryAddress: address.trim(),
        ...(motivation.length >= 10 ? { motivation } : {}),
      });
      router.push("/lifestyle/tester/status");
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not submit your application. Try again.",
        setError: setFormError,
      });
    }
  }

  const selectedSkin = SKIN_TYPES.find((s) => s.id === skinType);

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      <LifestylePageHeader
        backHref="/lifestyle"
        title="Become a tester"
        subtitle={featured?.name ?? "Product tester application"}
      />

      {!dropId ? (
        <div className="mt-6 rounded-2xl border border-neutral-border bg-neutral-white">
          <EmptyState
            compact
            icon={FlaskConical}
            title="No active drop to apply for"
            description="Check back on the Lifestyle hub when early access opens."
            actions={
              <Button variant="brand" className="rounded-full" asChild>
                <Link href="/lifestyle">Back to Dang Lifestyle</Link>
              </Button>
            }
          />
        </div>
      ) : null}

      {dropId ? (
      <>
      <div className="mt-6 rounded-2xl bg-primary-50 px-4 py-5 sm:px-5">
        <p className="text-base font-bold text-neutral-black">
          Try it first. Tell us the truth. 🧪
        </p>
        <p className="mt-2 text-sm leading-relaxed text-neutral-secondary">
          Selected testers get Dang Lifestyle products free, then share honest
          feedback right here.
        </p>
      </div>

      {formError ? (
        <p className="mt-4 text-sm text-error">{formError}</p>
      ) : null}

      <form onSubmit={(e) => void onSubmit(e)} className="mt-6 space-y-6">
        <fieldset>
          <legend className="text-sm font-bold text-neutral-black">
            What are you into?
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {TESTER_INTERESTS.map((interest) => {
              const active = interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                    active
                      ? "border-primary-500 bg-primary-50 text-primary-700"
                      : "border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface",
                  )}
                >
                  {interest}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="relative">
          <label
            htmlFor="skin-type"
            className="text-sm font-bold text-neutral-black"
          >
            Skin type
          </label>
          <button
            id="skin-type"
            type="button"
            onClick={() => setSkinOpen(!skinOpen)}
            className={cn(
              "mt-2 flex h-12 w-full items-center justify-between rounded-2xl border bg-neutral-white px-4 text-left text-sm",
              skinError ? "border-red-500" : "border-neutral-border",
              !selectedSkin && "text-neutral-placeholder",
            )}
          >
            {selectedSkin ? selectedSkin.label : "Select your skin type"}
            <ChevronDown
              className={cn(
                "size-5 text-neutral-placeholder transition-transform",
                skinOpen && "rotate-180",
              )}
            />
          </button>
          {skinError ? (
            <p className="mt-1.5 text-xs text-red-600">
              Pick one so we send you something that suits you.
            </p>
          ) : null}
          {skinOpen ? (
            <ul className="absolute left-0 right-0 top-full z-20 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-neutral-border bg-neutral-white p-2 shadow-lg">
              {SKIN_TYPES.map((skin) => (
                <li key={skin.id}>
                  <button
                    type="button"
                    className="w-full rounded-xl px-3 py-3 text-left hover:bg-neutral-surface"
                    onClick={() => {
                      setSkinType(skin.id);
                      setSkinOpen(false);
                    }}
                  >
                    <span className="block text-sm font-bold text-neutral-black">
                      {skin.label}
                    </span>
                    <span className="block text-xs text-neutral-secondary">
                      {skin.hint}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="address"
            className="text-sm font-bold text-neutral-black"
          >
            Delivery address
          </label>
          <input
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Where should we send products?"
            className={cn(
              "mt-2 h-12 w-full rounded-2xl border bg-neutral-white px-4 text-sm outline-none placeholder:text-neutral-placeholder focus:border-primary-400",
              addressError ? "border-red-500" : "border-neutral-border",
            )}
          />
          {addressError ? (
            <p className="mt-1.5 text-xs text-red-600">
              We need an address to ship to.
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="notes"
            className="text-sm font-bold text-neutral-black"
          >
            Anything we should know?
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Why you want to test, allergies, what you have tried before..."
            className="mt-2 w-full resize-none rounded-2xl border border-neutral-border bg-neutral-white px-4 py-3 text-sm outline-none placeholder:text-neutral-placeholder focus:border-primary-400"
          />
        </div>

        <div>
          <Button
            type="submit"
            variant={canSubmit ? "brand" : "secondary"}
            className="h-12 w-full rounded-full font-bold"
            disabled={!canSubmit || apply.isPending}
          >
            {apply.isPending ? "Submitting…" : "Submit application"}
          </Button>
          <p className="mt-3 text-center text-xs text-neutral-placeholder">
            Applying does not guarantee a place. Testers are chosen per drop.
          </p>
        </div>
      </form>
      </>
      ) : null}
    </div>
  );
}