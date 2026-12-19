"use client";

import * as React from "react";

/** Dummy countdown to next midnight-ish reset for UI */
export function useResetCountdown(hours = 14, minutes = 22) {
  const target = React.useMemo(
    () => Date.now() + hours * 3600000 + minutes * 60000,
    [hours, minutes]
  );
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target - now);
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m`;
}