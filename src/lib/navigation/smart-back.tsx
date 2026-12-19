"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";

/** Matches profile top bar — solid white circle, no hover wash. */
export const smartBackIconButtonClass =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white p-0 text-neutral-dark";

/** Text + label rows — transparent, no default button chrome. */
export const smartBackTextRowClass =
  "inline-flex items-center gap-2 bg-transparent p-0 text-sm font-medium text-neutral-dark hover:text-neutral-black";

/** Internal app paths only — blocks open redirects. */
export function isSafeAppPath(path: string): boolean {
  const p = path.trim();
  if (!p.startsWith("/") || p.startsWith("//")) return false;
  if (p.includes("://")) return false;
  return true;
}

export function useSmartBack(fallback = "/home") {
  const router = useRouter();
  const safeFallback = isSafeAppPath(fallback) ? fallback : "/home";

  return React.useCallback(
    (explicitHref?: string | null) => {
      const explicit = explicitHref?.trim();
      if (
        typeof window !== "undefined"
        && window.history.length > 1
      ) {
        router.back();
        return;
      }
      if (explicit && isSafeAppPath(explicit)) {
        router.push(explicit);
        return;
      }
      router.push(safeFallback);
    },
    [router, safeFallback],
  );
}

type SmartBackButtonProps = {
  fallback?: string;
  explicitHref?: string | null;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
};

export function SmartBackButton({
  fallback = "/home",
  explicitHref,
  className,
  children,
  "aria-label": ariaLabel = "Go back",
}: SmartBackButtonProps) {
  const onBack = useSmartBack(fallback);

  return (
    <button
      type="button"
      onClick={() => onBack(explicitHref)}
      className={cn(
        "m-0 border-0 font-inherit leading-none appearance-none",
        className,
      )}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}