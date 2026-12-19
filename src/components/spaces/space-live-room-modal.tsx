"use client";

import * as React from "react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

const PARTICIPANTS = [
  { name: "Aisha Aminu", role: "Speaker", initials: "A", color: "#817CE6" },
  { name: "Kemi Adeyemi", role: "Speaker", initials: "K", color: "#EB7B5E" },
  { name: "Temi A.", role: "Listener", initials: "T", color: "#3EAA88" },
  { name: "Amara K.", role: "Listener", initials: "A", color: "#C4A484" },
  { name: "Fatima O.", role: "Listener", initials: "F", color: "#D4A574" },
] as const;

type SpaceLiveRoomModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const SpaceLiveRoomModal = React.memo(function SpaceLiveRoomModal({
  open,
  onOpenChange,
}: SpaceLiveRoomModalProps) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Building Wealth in today's economy"
      size="lg"
      className="max-w-lg"
    >
      <p className="text-sm text-neutral-secondary">
        Hosted by{" "}
        <span className="font-semibold text-neutral-black">Aisha Aminu</span>
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {PARTICIPANTS.map((p) => (
          <div
            key={p.name}
            className="rounded-2xl bg-primary-50 p-3 text-center"
          >
            <Avatar
              initials={p.initials}
              color={p.color}
              size="lg"
              className="mx-auto"
            />
            <p className="mt-2 truncate text-xs font-semibold text-neutral-black">
              {p.name}
            </p>
            <p className="text-[10px] text-primary-600">{p.role}</p>
          </div>
        ))}
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary-300 bg-primary-50/50 p-3">
          <div className="flex -space-x-2">
            {PARTICIPANTS.slice(0, 3).map((p, i) => (
              <Avatar
                key={i}
                initials={p.initials}
                color={p.color}
                size="sm"
                className="ring-2 ring-primary-50"
              />
            ))}
          </div>
          <p className="mt-2 text-xs font-semibold text-primary-700">
            +26 People
          </p>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button variant="brand" onClick={() => onOpenChange(false)}>
          Join Live Room
        </Button>
      </div>
    </Modal>
  );
});