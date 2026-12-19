import { Shield } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { CURRENT_USER } from "@/lib/dummy-data";

export function SettingsIdentityBanner() {
  return (
    <section className="dang-surface mt-6 bg-neutral-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar
            initials={CURRENT_USER.initials}
            color={CURRENT_USER.color}
            src={CURRENT_USER.avatarSrc}
            size="lg"
          />
          <div className="min-w-0">
            <p className="font-bold text-neutral-black">{CURRENT_USER.name}</p>
            <p className="text-sm text-neutral-secondary">amy.j@email.com</p>
            <p className="text-xs text-neutral-placeholder">Member since Jan 2025</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Shield className="size-3.5" />
          Security: Good
        </span>
      </div>
    </section>
  );
}