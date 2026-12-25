"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { SistersAside } from "@/components/sisters/sisters-aside";

export function SistersLayoutAside() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const geo = searchParams.get("geo");

  const isHub = pathname === "/sisters-near-you";
  const isNearbyList =
    pathname === "/sisters-near-you/nearby"
    || pathname.startsWith("/sisters-near-you/nearby/");
  const spacesVariant =
    isHub && geo === "jos" ? "anyone" : "near";
  const spacesTitle =
    isHub && geo === "jos"
      ? "Spaces anyone can join"
      : "Spaces near you";

  /** Main column already lists sisters nearby — rail is search + spaces only. */
  const showSistersWidget = !isHub && !isNearbyList;

  return (
    <SistersAside
      spacesVariant={spacesVariant}
      spacesTitle={spacesTitle}
      showSistersWidget={showSistersWidget}
    />
  );
}