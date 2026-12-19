"use client";

import * as React from "react";

import { AsideSistersNearYou } from "@/components/app/aside-sisters-near-you";
import { AsideSearchPeople } from "@/components/sisters/aside-search-people";
import { AsideSpacesNearYou } from "@/components/sisters/aside-spaces-near-you";
import { cn } from "@/lib/utils";

type SistersAsideProps = {
  spacesVariant?: "near" | "anyone";
  spacesTitle?: string;
  showSistersWidget?: boolean;
  className?: string;
};

export const SistersAside = React.memo(function SistersAside({
  spacesVariant = "near",
  spacesTitle,
  showSistersWidget = true,
  className,
}: SistersAsideProps) {
  return (
    <aside
      className={cn(
        "hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto rounded-[20px] bg-neutral-background py-4 xl:flex",
        className
      )}
    >
      <AsideSearchPeople />
      {showSistersWidget ? <AsideSistersNearYou seeAllHref="/sisters-near-you/nearby" /> : null}
      <AsideSpacesNearYou title={spacesTitle} variant={spacesVariant} />
    </aside>
  );
});