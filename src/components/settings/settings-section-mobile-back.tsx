"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { settingsSectionBackMobile } from "@/lib/layout-breakpoints";
import { smartBackIconButtonClass } from "@/lib/navigation/smart-back";
import { cn } from "@/lib/utils";

type SettingsSectionMobileBackProps = {
  className?: string;
};

export function SettingsSectionMobileBack({
  className,
}: SettingsSectionMobileBackProps) {
  return (
    <Link
      href="/settings"
      className={cn(
        smartBackIconButtonClass,
        settingsSectionBackMobile,
        className,
      )}
      aria-label="Back to settings"
    >
      <ChevronLeft className="size-5" strokeWidth={2} />
    </Link>
  );
}