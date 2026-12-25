import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { cn } from "@/lib/utils";

type SettingsPageHeaderProps = {
  backHref?: string;
  backClassName?: string;
};

export function SettingsPageHeader({
  backHref = "/profile",
  backClassName,
}: SettingsPageHeaderProps) {
  return (
    <header className="flex items-center gap-3">
      <Link
        href={backHref}
        className={cn(
          "inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white hover:bg-neutral-surface",
          backClassName,
        )}
        aria-label="Back"
      >
        <ChevronLeft className="size-5" />
      </Link>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-black">
          Profile Settings
        </h1>
        <p className="mt-0.5 text-sm text-neutral-secondary">
          Manage your account, security, privacy and more.
        </p>
      </div>
    </header>
  );
}