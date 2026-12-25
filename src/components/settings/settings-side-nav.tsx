"use client";

import { ChevronRight } from "lucide-react";

import {
  SETTINGS_NAV,
  type SettingsNavItem,
  type SettingsSection,
} from "@/lib/settings-data";
import { settingsStickyNavColumn } from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

type SettingsSideNavProps = {
  active: SettingsSection | null;
  onSelect: (id: SettingsSection) => void;
  className?: string;
};

export function SettingsSideNav({
  active,
  onSelect,
  className,
}: SettingsSideNavProps) {
  return (
    <nav
      className={cn(
        "dang-surface h-fit w-full max-w-[360px] bg-neutral-white p-4",
        settingsStickyNavColumn,
        className,
      )}
    >
      {SETTINGS_NAV.map((group) => (
        <div key={group.group} className="mb-4 last:mb-0">
          <p className="text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
            {group.group}
          </p>
          <ul className="mt-2">
            {group.items.map((item) => (
              <NavRow
                key={item.id}
                item={item}
                active={active === item.id}
                onSelect={() => onSelect(item.id)}
                variant="compact"
              />
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

type NavRowProps = {
  item: SettingsNavItem;
  active?: boolean;
  onSelect: () => void;
  variant: "hub" | "compact";
};

export function NavRow({ item, active, onSelect, variant }: NavRowProps) {
  const danger = item.id === "delete-account";
  const Icon = item.icon;

  if (variant === "hub") {
    return (
      <li>
        <button
          type="button"
          onClick={onSelect}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-neutral-surface",
            danger && "text-rose-600"
          )}
        >
          <span
            className={cn(
              "inline-flex size-10 shrink-0 items-center justify-center rounded-xl",
              danger ? "bg-rose-50 text-rose-600" : "bg-primary-50 text-primary-600"
            )}
          >
            <Icon className="size-[18px]" strokeWidth={1.75} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">{item.label}</span>
            {item.hubSubtitle ? (
              <span className="block text-xs text-neutral-secondary">
                {item.hubSubtitle}
              </span>
            ) : null}
          </span>
          {item.hubBadge ? (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-bold",
                item.hubBadge.className
              )}
            >
              {item.hubBadge.label}
            </span>
          ) : null}
          <ChevronRight className="size-4 shrink-0 text-neutral-placeholder" />
        </button>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors",
          active && !danger && "bg-primary-50 text-primary-700",
          active && danger && "bg-rose-50 text-rose-600",
          !active && danger && "text-rose-600 hover:bg-rose-50",
          !active && !danger && "text-neutral-black hover:bg-neutral-surface"
        )}
      >
        <span className="flex items-center gap-2">
          <Icon className="size-4 shrink-0 opacity-80" strokeWidth={1.75} />
          {item.label}
        </span>
        <ChevronRight className="size-4 opacity-60" />
      </button>
    </li>
  );
}