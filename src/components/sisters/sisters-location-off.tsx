"use client";

import * as React from "react";
import Link from "next/link";
import { MapPinOff } from "lucide-react";

import { cn } from "@/lib/utils";

type SistersLocationOffProps = {
  className?: string;
};

export const SistersLocationOff = React.memo(function SistersLocationOff({
  className,
}: SistersLocationOffProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center bg-transparent px-6 py-12 text-center",
        className
      )}
    >
      <span className="inline-flex size-16 items-center justify-center rounded-full bg-primary-50 text-primary-500">
        <MapPinOff className="size-8" strokeWidth={1.5} aria-hidden />
      </span>
      <h2 className="mt-4 text-lg font-bold text-neutral-black">
        Turn on location to see sisters nearby
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-secondary">
        Share your location in Settings so we can show members near you. Your
        exact location is never shown on your profile.
      </p>
      <Link
        href="/settings?section=sisters-location"
        className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary-500 px-6 text-sm font-bold text-white transition-colors hover:bg-primary-600"
      >
        Open privacy settings
      </Link>
    </div>
  );
});