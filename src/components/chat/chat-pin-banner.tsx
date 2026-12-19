"use client";

import * as React from "react";
import { Bell } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";

export const ChatPinBanner = React.memo(function ChatPinBanner() {
  return (
    <div className="mx-4 mt-3 rounded-2xl bg-primary-50 p-4">
      <p className="text-[10px] font-bold uppercase tracking-wide text-primary-600">
        Upcoming circle session
      </p>
      <h2 className="mt-1 text-sm font-bold text-neutral-black">
        Women & Leadership Monthly Roundtable
      </h2>
      <p className="mt-1 text-xs text-neutral-secondary">
        Hosted by Aisha Aminu · Tomorrow · 7:00 PM
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex -space-x-2">
          {["A", "B", "C"].map((l, i) => (
            <Avatar
              key={l}
              initials={l}
              color={i === 0 ? "#E8B4B8" : "#A8C5E8"}
              size="sm"
              className="ring-2 ring-primary-50"
            />
          ))}
          <span className="flex items-center pl-3 text-xs text-neutral-secondary">
            24 interested
          </span>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-full bg-primary-500 px-4 py-2 text-xs font-bold text-white"
        >
          <Bell className="size-3.5" />
          Remind Me
        </button>
      </div>
    </div>
  );
});