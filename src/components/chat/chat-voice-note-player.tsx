"use client";

import * as React from "react";
import { Pause, Play } from "lucide-react";

import { cn } from "@/lib/utils";

const BAR_COUNT = 28;

function barHeights(seed: string): number[] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 9973;
  }
  return Array.from({ length: BAR_COUNT }, (_, i) => {
    h = (h * 17 + i * 13) % 100;
    return 28 + (h % 72);
  });
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

type ChatVoiceNotePlayerProps = {
  messageId: string;
  url: string;
  outbound: boolean;
  initialDuration?: string;
};

export function ChatVoiceNotePlayer({
  messageId,
  url,
  outbound,
  initialDuration = "00:00",
}: ChatVoiceNotePlayerProps) {
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [durationLabel, setDurationLabel] =
    React.useState(initialDuration);
  const heights = React.useMemo(() => barHeights(messageId), [messageId]);

  React.useEffect(() => {
    const el = new Audio(url);
    audioRef.current = el;

    const onLoaded = () => {
      if (Number.isFinite(el.duration)) {
        setDurationLabel(formatDuration(el.duration));
      }
    };
    const onTime = () => {
      if (el.duration > 0) {
        setProgress(el.currentTime / el.duration);
      }
    };
    const onEnded = () => {
      setPlaying(false);
      setProgress(0);
    };

    el.addEventListener("loadedmetadata", onLoaded);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("ended", onEnded);

    return () => {
      el.pause();
      el.removeEventListener("loadedmetadata", onLoaded);
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("ended", onEnded);
      audioRef.current = null;
    };
  }, [url]);

  const toggle = React.useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      void el.play().then(() => setPlaying(true)).catch(() => {});
    }
  }, [playing]);

  const playedBars = Math.floor(progress * BAR_COUNT);

  return (
    <div
      className={cn(
        "flex min-w-[220px] max-w-xs items-center gap-2.5 rounded-full px-3 py-2",
        outbound
          ? "bg-primary-500 text-white"
          : "border border-[#ECEBF2] bg-neutral-white text-neutral-black",
      )}
    >
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause" : "Play"}
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
          outbound
            ? "bg-white/20 text-white hover:bg-white/30"
            : "bg-primary-100 text-primary-600 hover:bg-primary-200",
        )}
      >
        {playing ? <Pause className="size-4" /> : <Play className="size-4 pl-0.5" />}
      </button>
      <div className="flex h-8 flex-1 items-end justify-center gap-[2px]" aria-hidden>
        {heights.map((pct, i) => (
          <span
            key={i}
            className={cn(
              "w-[3px] rounded-full transition-colors",
              outbound
                ? i < playedBars
                  ? "bg-white"
                  : "bg-white/45"
                : i < playedBars
                  ? "bg-primary-500"
                  : "bg-primary-200",
            )}
            style={{ height: `${pct}%` }}
          />
        ))}
      </div>
      <span
        className={cn(
          "shrink-0 text-xs tabular-nums",
          outbound ? "text-white/95" : "text-neutral-secondary",
        )}
      >
        {durationLabel}
      </span>
    </div>
  );
}