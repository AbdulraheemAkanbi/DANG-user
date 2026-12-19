"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";

type SpaceJoinGateProps = {
  onJoin: () => void;
};

export const SpaceJoinGate = React.memo(function SpaceJoinGate({
  onJoin,
}: SpaceJoinGateProps) {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-neutral-white/60 p-6 backdrop-blur-sm">
      <div className="dang-surface max-w-md bg-neutral-white p-6 text-center">
        <h2 className="text-lg font-bold text-neutral-black">
          Join this space to view conversations
        </h2>
        <p className="mt-2 text-sm text-neutral-secondary">
          Connect with sisters and see what&apos;s being shared.
        </p>
        <Button
          variant="brand"
          className="mt-4 rounded-full px-8"
          onClick={onJoin}
        >
          Join Space
        </Button>
      </div>
    </div>
  );
});