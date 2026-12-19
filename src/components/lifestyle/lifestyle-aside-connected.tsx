"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

import {
  LifestyleAsideApply,
  LifestyleAsideFeedback,
  LifestyleAsideHub,
  LifestyleAsideProductClosed,
  LifestyleAsideProductOpen,
} from "@/components/lifestyle/lifestyle-aside-panels";
import { lifestyleAsideVariant } from "@/lib/lifestyle-data";

export function LifestyleAsideConnected() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const variant = lifestyleAsideVariant(pathname, searchParams.get("window"));

  if (!variant) return null;

  return (
    <aside className="hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto py-4 xl:flex">
      {variant === "hub" ? <LifestyleAsideHub /> : null}
      {variant === "apply" ? <LifestyleAsideApply /> : null}
      {variant === "feedback" ? <LifestyleAsideFeedback /> : null}
      {variant === "product-open" ? <LifestyleAsideProductOpen /> : null}
      {variant === "product-closed" ? <LifestyleAsideProductClosed /> : null}
    </aside>
  );
}