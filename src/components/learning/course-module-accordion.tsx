"use client";

import * as React from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  ChevronUp,
  CloudDownload,
  PlayCircle,
} from "lucide-react";

import type { CourseModule } from "@/lib/learning-data";
import { cn } from "@/lib/utils";

type CourseModuleAccordionProps = {
  modules: CourseModule[];
  courseSlug: string;
  defaultOpenId?: string;
  lessonLinkBase?: string;
};

export function CourseModuleAccordion({
  modules,
  courseSlug,
  defaultOpenId,
  lessonLinkBase,
}: CourseModuleAccordionProps) {
  const [openId, setOpenId] = React.useState(
    defaultOpenId ?? modules[0]?.id ?? ""
  );

  const base = lessonLinkBase ?? `/learning/${courseSlug}/lessons`;

  return (
    <div className="dang-surface divide-y divide-neutral-border/70 bg-neutral-white">
      {modules.map((mod) => {
        const open = openId === mod.id;
        return (
          <section key={mod.id}>
            <button
              type="button"
              onClick={() => setOpenId(open ? "" : mod.id)}
              className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left sm:px-5"
            >
              <span>
                <span className="block text-sm font-bold text-neutral-black">
                  {mod.title}
                </span>
                <span className="text-xs text-neutral-placeholder">
                  {mod.lessonCount} Lessons
                </span>
              </span>
              {open ? (
                <ChevronUp className="size-4 shrink-0 text-neutral-placeholder" />
              ) : (
                <ChevronDown className="size-4 shrink-0 text-neutral-placeholder" />
              )}
            </button>
            {open && mod.lessons.length > 0 ? (
              <ul className="border-t border-neutral-border/60 bg-primary-50/30 px-2 py-2 sm:px-3">
                {mod.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <Link
                      href={`${base}/${lesson.id}`}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                        lesson.current
                          ? "bg-primary-100/80 font-medium text-primary-700"
                          : "text-neutral-dark hover:bg-neutral-white/80"
                      )}
                    >
                      {lesson.completed ? (
                        <Check className="size-4 shrink-0 text-primary-500" />
                      ) : (
                        <PlayCircle className="size-4 shrink-0 text-neutral-placeholder" />
                      )}
                      <span className="min-w-0 flex-1 truncate">
                        {lesson.title}
                      </span>
                      {lesson.downloadable ? (
                        <CloudDownload className="size-4 shrink-0 text-neutral-placeholder" />
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}