"use client";

import * as React from "react";

import {
  shellDefaultRightRailWidth,
  shellRailStickyTop,
  shellRightRail,
} from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

const TOP_INSET_GUTTER_PX = 12; // tailwind top-3

/**
 * Sticky right column with X-style document-scroll sync (inner translate + margin collapse).
 */
export function RightRailScrollSlot({
  shellGutter = false,
  scrollSync = true,
  className,
  visibilityClassName = shellRightRail,
  widthClassName = shellDefaultRightRailWidth,
  children,
}: {
  shellGutter?: boolean;
  scrollSync?: boolean;
  className?: string;
  visibilityClassName?: string;
  widthClassName?: string;
  children: React.ReactNode;
}) {
  const slotRef = React.useRef<HTMLDivElement>(null);
  const innerRef = React.useRef<HTMLDivElement>(null);
  const travelPxRef = React.useRef(0);
  const lastScrollYRef = React.useRef(0);
  const topOffset = shellGutter ? TOP_INSET_GUTTER_PX : 0;

  const clearMotion = React.useCallback(() => {
    travelPxRef.current = 0;
    const slot = slotRef.current;
    const inner = innerRef.current;
    if (inner) inner.style.transform = "";
    if (slot) slot.style.marginBottom = "";
  }, []);

  React.useLayoutEffect(() => {
    clearMotion();

    if (!scrollSync) return;

    const slot = slotRef.current;
    const inner = innerRef.current;
    if (!slot || !inner) return;

    const row = slot.parentElement;
    const main = row?.firstElementChild ?? null;

    let raf = 0;

    const maxTravel = () => {
      const viewable = window.innerHeight - topOffset;
      const contentH = inner.offsetHeight;
      return Math.max(0, contentH - viewable);
    };

    const applyMotion = () => {
      const travel = travelPxRef.current;
      if (travel <= 0) {
        inner.style.transform = "";
        slot.style.marginBottom = "";
        return;
      }
      inner.style.transform = `translate3d(0, -${travel}px, 0)`;
      slot.style.marginBottom = `-${travel}px`;
    };

    const sync = () => {
      raf = 0;
      const cap = maxTravel();
      travelPxRef.current = Math.min(travelPxRef.current, cap);

      if (cap <= 0) {
        clearMotion();
        return;
      }

      const top = slot.getBoundingClientRect().top;
      const stuck = top <= topOffset + 0.5;

      if (!stuck) {
        clearMotion();
        return;
      }

      applyMotion();
    };

    const onScroll = () => {
      const cap = maxTravel();
      const y = window.scrollY;
      const dy = y - lastScrollYRef.current;
      lastScrollYRef.current = y;

      const top = slot.getBoundingClientRect().top;
      const stuck = top <= topOffset + 0.5;

      if (stuck && cap > 0 && dy !== 0) {
        travelPxRef.current = Math.min(
          Math.max(0, travelPxRef.current + dy),
          cap,
        );
      } else if (!stuck) {
        travelPxRef.current = 0;
      }

      if (!raf) raf = window.requestAnimationFrame(sync);
    };

    const onResize = () => {
      if (window.scrollY <= topOffset + 2) {
        travelPxRef.current = 0;
      } else {
        travelPxRef.current = Math.min(travelPxRef.current, maxTravel());
      }
      if (!raf) raf = window.requestAnimationFrame(sync);
    };

    lastScrollYRef.current = window.scrollY;
    sync();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    const ro = new ResizeObserver(onResize);
    ro.observe(inner);
    if (main instanceof HTMLElement) ro.observe(main);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
      clearMotion();
    };
  }, [clearMotion, scrollSync, topOffset]);

  return (
    <div
      ref={slotRef}
      className={cn(
        "sticky h-fit self-start",
        widthClassName,
        visibilityClassName,
        shellGutter ? shellRailStickyTop : "top-0",
        className,
      )}
    >
      <div ref={innerRef}>{children}</div>
    </div>
  );
}