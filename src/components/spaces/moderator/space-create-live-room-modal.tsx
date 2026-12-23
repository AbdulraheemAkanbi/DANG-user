"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Calendar, ChevronRight, Mic2, Video, X } from "lucide-react";
import { toast } from "sonner";

import {
  useStartSpaceLiveRoomMutation,
} from "@/app/spaces/api-requests";
import { SpaceMemberPickerModal } from "@/components/spaces/moderator/space-member-picker-modal";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { handleApiError } from "@/lib/api-error";
import { spaceLivePath } from "@/lib/live-session/paths";
import { normalizeStartLiveRoomResponse } from "@/lib/live-session/start-live-room";
import type { SpaceDetail } from "@/lib/spaces-data";
import { cn } from "@/lib/utils";

type SpaceCreateLiveRoomModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  space: SpaceDetail;
  onScheduled?: () => void;
};

export function SpaceCreateLiveRoomModal({
  open,
  onOpenChange,
  space,
  onScheduled,
}: SpaceCreateLiveRoomModalProps) {
  const router = useRouter();
  const spaceId = space.spaceId ?? space.id;
  const startMutation = useStartSpaceLiveRoomMutation(spaceId);

  const [title, setTitle] = React.useState(space.name);
  const [startMode, setStartMode] = React.useState<"now" | "schedule">("now");
  const [date, setDate] = React.useState("");
  const [time, setTime] = React.useState("10:00");
  const [speakerIds, setSpeakerIds] = React.useState<string[]>([]);
  const [speakerPickerOpen, setSpeakerPickerOpen] = React.useState(false);
  const [speakerLabels, setSpeakerLabels] = React.useState<
    Record<string, string>
  >({});

  React.useEffect(() => {
    if (open) {
      setTitle(space.name);
      setStartMode("now");
      setSpeakerIds([]);
      setSpeakerLabels({});
    }
  }, [open, space.name]);

  const submit = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      toast.error("Add a room title.");
      return;
    }
    let startsAt: string | undefined;
    if (startMode === "schedule") {
      if (!date) {
        toast.error("Pick a date.");
        return;
      }
      const iso = new Date(`${date}T${time || "10:00"}:00`).toISOString();
      if (Number.isNaN(new Date(iso).getTime())) {
        toast.error("Invalid date or time.");
        return;
      }
      startsAt = iso;
    }
    try {
      const created = await startMutation.mutateAsync({
        title: trimmed,
        startsAt,
        speakerIds: speakerIds.length > 0 ? speakerIds : undefined,
        notifyMembers: true,
      });
      const eventId = normalizeStartLiveRoomResponse(created);
      toast.success(
        startMode === "now" ? "Live room started." : "Live room scheduled.",
      );
      onOpenChange(false);
      onScheduled?.();
      if (startMode === "now") {
        if (eventId) {
          router.push(spaceLivePath(spaceId, eventId, { phase: "live" }));
        } else {
          toast.message(
            "Room is live — use Join Live on the space when the banner appears.",
          );
        }
      }
    } catch (err) {
      handleApiError(err, { fallback: "Could not create live room." });
    }
  };

  return (
    <>
      <Modal
        open={open}
        onOpenChange={onOpenChange}
        title="Create Live Room"
        size="md"
        className="max-w-lg"
      >
        <label className="block text-xs font-semibold text-neutral-dark">
          Room title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-neutral-border px-3 text-sm outline-none focus:border-primary-400"
          />
        </label>

        <fieldset className="mt-4 space-y-2">
          <legend className="text-xs font-semibold text-neutral-dark">
            When to start
          </legend>
          <StartOption
            active={startMode === "now"}
            icon={Video}
            title="Start Now"
            subtitle="Go live immediately"
            onSelect={() => setStartMode("now")}
          />
          <StartOption
            active={startMode === "schedule"}
            icon={Calendar}
            title="Schedule for later"
            subtitle="Choose date and time"
            onSelect={() => setStartMode("schedule")}
          />
          {startMode === "schedule" ? (
            <div className="mt-2 grid grid-cols-2 gap-2 pl-1">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-10 rounded-xl border border-neutral-border px-3 text-sm"
              />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="h-10 rounded-xl border border-neutral-border px-3 text-sm"
              />
            </div>
          ) : null}
        </fieldset>

        <input
          type="hidden"
          name="speakers"
          value={speakerIds.join(",")}
        />

        <button
          type="button"
          className="mt-4 flex w-full items-center gap-3 rounded-xl border border-neutral-border px-3 py-3 text-left hover:bg-neutral-surface"
          onClick={() => setSpeakerPickerOpen(true)}
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <Mic2 className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-neutral-black">
              Select Speakers (Optional)
            </span>
            <span className="block text-xs text-neutral-secondary">
              Choose members to invite as speakers
            </span>
          </span>
          <ChevronRight className="size-4 text-neutral-placeholder" />
        </button>

        {speakerIds.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {speakerIds.map((id) => (
              <li
                key={id}
                className="flex items-center justify-between rounded-xl bg-neutral-surface px-3 py-2 text-sm"
              >
                <span>{speakerLabels[id] ?? id}</span>
                <button
                  type="button"
                  aria-label="Remove speaker"
                  onClick={() =>
                    setSpeakerIds((ids) => ids.filter((x) => x !== id))
                  }
                >
                  <X className="size-4 text-neutral-secondary" />
                </button>
              </li>
            ))}
            <button
              type="button"
              className="text-xs font-semibold text-primary-600"
              onClick={() => setSpeakerPickerOpen(true)}
            >
              + Add More
            </button>
          </ul>
        ) : null}

        <div className="mt-6 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="brand"
            className="rounded-full"
            disabled={startMutation.isPending}
            onClick={() => void submit()}
          >
            {startMutation.isPending
              ? "Please wait…"
              : startMode === "now"
                ? "Go live Now"
                : "Schedule Live"}
          </Button>
        </div>
      </Modal>

      <SpaceMemberPickerModal
        open={speakerPickerOpen}
        onOpenChange={setSpeakerPickerOpen}
        title="Select Speakers"
        mode="multi"
        confirmLabel="Continue"
        dataSource={{ kind: "space-members", spaceId }}
        initialSelectedIds={speakerIds}
        onConfirm={(ids) => {
          setSpeakerIds(ids);
          setSpeakerPickerOpen(false);
        }}
      />
    </>
  );
}

function StartOption({
  active,
  icon: Icon,
  title,
  subtitle,
  onSelect,
}: {
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left",
        active ? "border-primary-400 bg-primary-50/40" : "border-neutral-border",
      )}
    >
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
          active ? "border-primary-500" : "border-neutral-border",
        )}
      >
        {active ? (
          <span className="size-2 rounded-full bg-primary-500" />
        ) : null}
      </span>
      <Icon className="size-4 text-primary-600" />
      <span>
        <span className="block text-sm font-semibold text-neutral-black">
          {title}
        </span>
        <span className="block text-xs text-neutral-secondary">{subtitle}</span>
      </span>
    </button>
  );
}