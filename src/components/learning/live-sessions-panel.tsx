"use client";

import * as React from "react";
import Link from "next/link";
import { Calendar, Play, Radio } from "lucide-react";

import { useJoinLiveSessionMutation } from "@/app/(app)/learning/api-requests";
import { Button } from "@/components/ui/button";
import {
  collectLiveSessions,
  filterLiveSessions,
  type LiveSessionCard,
  type LiveSessionFilter,
} from "@/lib/learning/live-sessions";
import type { CourseModule } from "@/lib/learning/types";
import { lessonPath } from "@/lib/learning/normalize";
import { cn } from "@/lib/utils";

const FILTERS: { id: LiveSessionFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
];

type LiveSessionsPanelProps = {
  courseId: string;
  modules: CourseModule[];
  instructorName: string;
};

export function LiveSessionsPanel({
  courseId,
  modules,
  instructorName,
}: LiveSessionsPanelProps) {
  const [filter, setFilter] = React.useState<LiveSessionFilter>("all");
  const sessions = React.useMemo(
    () => collectLiveSessions(modules, instructorName),
    [modules, instructorName],
  );
  const visible = filterLiveSessions(sessions, filter);

  if (sessions.length === 0) {
    return (
      <div className="dang-surface flex flex-col items-center justify-center bg-neutral-white px-6 py-14 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-neutral-surface">
          <Radio className="size-6 text-neutral-placeholder" />
        </div>
        <p className="mt-5 text-base font-bold text-neutral-black">
          No live sessions scheduled
        </p>
        <p className="mt-2 max-w-md text-sm text-neutral-secondary">
          When the instructor schedules a live room, it will show up here with
          join links and replays.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              filter === item.id
                ? "bg-primary-500 text-white"
                : "bg-neutral-surface text-neutral-dark hover:bg-neutral-border/40",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {visible.length === 0 ? (
          <li className="rounded-2xl border border-neutral-border bg-neutral-white px-4 py-8 text-center text-sm text-neutral-secondary">
            No sessions in this filter.
          </li>
        ) : (
          visible.map((session) => (
            <LiveSessionRow
              key={session.lessonId}
              courseId={courseId}
              session={session}
            />
          ))
        )}
      </ul>
    </div>
  );
}

function LiveSessionRow({
  courseId,
  session,
}: {
  courseId: string;
  session: LiveSessionCard;
}) {
  const joinMutation = useJoinLiveSessionMutation(session.lessonId);
  const meta = formatSessionMeta(session);

  return (
    <li className="dang-surface flex gap-4 bg-neutral-white p-3 sm:p-4">
      <div className="relative flex size-20 shrink-0 items-center justify-center rounded-xl bg-neutral-800 text-white sm:size-24">
        {session.bucket === "live" ? (
          <>
            <Radio className="size-8 opacity-80" />
            <span className="absolute left-2 top-2 rounded-md bg-red-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Live
            </span>
          </>
        ) : session.bucket === "upcoming" ? (
          <Calendar className="size-8 opacity-80" />
        ) : (
          <Play className="size-8 opacity-80" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-neutral-black sm:text-base">
          {session.title}
        </p>
        <p className="mt-1 text-xs text-neutral-secondary sm:text-sm">
          {session.instructor}
        </p>
        <p className="mt-1 text-xs text-neutral-placeholder">{meta}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {session.bucket === "live" ? (
            <Button
              variant="brand"
              size="sm"
              className="rounded-full"
              disabled={joinMutation.isPending}
              onClick={async () => {
                const result = await joinMutation.mutateAsync();
                const url = result?.joinUrl;
                if (url) window.open(url, "_blank", "noopener,noreferrer");
              }}
            >
              Join now
            </Button>
          ) : session.bucket === "upcoming" ? (
            <Button variant="outline" size="sm" className="rounded-full" asChild>
              <Link href={lessonPath(courseId, session.lessonId)}>View details</Link>
            </Button>
          ) : (
            <Button variant="brand" size="sm" className="rounded-full" asChild>
              <Link href={lessonPath(courseId, session.lessonId)}>Watch replay</Link>
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

function formatSessionMeta(session: LiveSessionCard): string {
  if (session.bucket === "live") {
    return "Live now • Today";
  }
  const parts: string[] = [];
  if (session.duration) parts.push(session.duration);
  if (session.scheduledFor) {
    const d = new Date(session.scheduledFor);
    parts.push(
      d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    );
  }
  return parts.join(" • ") || "Scheduled session";
}