import Link from "next/link";
import { ChevronLeft } from "lucide-react";

type SettingsPageHeaderProps = {
  backHref?: string;
};

export function SettingsPageHeader({ backHref = "/profile" }: SettingsPageHeaderProps) {
  return (
    <header className="flex items-center gap-3">
      <Link
        href={backHref}
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white hover:bg-neutral-surface"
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