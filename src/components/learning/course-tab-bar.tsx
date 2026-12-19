"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import type { CourseTabId } from "@/lib/learning-data";
import { COURSE_TABS, COURSE_TAB_LABELS } from "@/lib/learning-data";
import { cn } from "@/lib/utils";

function tabHref(courseId: string, id: CourseTabId, searchParams: URLSearchParams) {
  const next = new URLSearchParams(searchParams.toString());
  if (id === "information") next.delete("tab");
  else next.set("tab", id);
  const q = next.toString();
  return q ? `/learning/${courseId}?${q}` : `/learning/${courseId}`;
}

type CourseTabBarProps = {
  courseId: string;
  tab: CourseTabId;
  className?: string;
};

export function CourseTabBar({ courseId, tab, className }: CourseTabBarProps) {
  const searchParams = useSearchParams();

  return (
    <div role="tablist" className={cn("w-full border-b border-neutral-border/60", className)}>
      <div className="flex items-end gap-6 sm:gap-8">
        {COURSE_TABS.map((id) => {
          const active = tab === id;
          return (
            <Link
              key={id}
              href={tabHref(courseId, id, searchParams)}
              role="tab"
              aria-selected={active}
              className={cn(
                "inline-flex flex-col items-stretch pb-3 transition-colors",
                active
                  ? "font-bold text-neutral-black"
                  : "font-normal text-neutral-placeholder hover:text-neutral-secondary"
              )}
            >
              <span className="text-sm sm:text-base">{COURSE_TAB_LABELS[id]}</span>
              <span
                aria-hidden
                className={cn(
                  "mt-2 h-[3px] w-full rounded-full",
                  active ? "bg-primary-500" : "bg-transparent"
                )}
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}