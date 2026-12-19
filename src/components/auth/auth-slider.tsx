"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

const SLIDES = [
  {
    id: "welcome-home",
    image: "/dang_slyd_1.png",
    headline: (
      <>
        welcome home{" "}
        <span aria-hidden="true">🌸</span> <span aria-hidden="true">🎀</span>
      </>
    ),
    subtext:
      "faith. ambition. healing. friendship. all in one private community.",
  },
  {
    id: "how-do-you-feel",
    image: "/dang_slyd_2.png",
    headline: (
      <>
        h<span className="inline-block translate-y-0.5">😊</span>w d
        <span className="inline-block translate-y-0.5">😊</span> you feel?
      </>
    ),
    subtext:
      "wake up to prayers, reflections and daily encouragement before the world gets noisy.",
  },
] as const;

export function AuthSlider() {
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    SLIDES.forEach((slide) => {
      const img = new window.Image();
      img.src = slide.image;
    });
  }, []);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative h-full min-h-screen w-full overflow-hidden bg-[#1a1a1a]">
      {SLIDES.map((slide, i) => (
        <div
          key={slide.id}
          className="absolute inset-0 transition-transform duration-700 ease-in-out will-change-transform"
          style={{ transform: `translate3d(${(i - index) * 100}%, 0, 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-black/10" />

          <div className="relative z-10 flex h-full min-h-screen flex-col justify-between p-10 text-neutral-white">
            <p className="text-h2 font-black tracking-tight">Dang!</p>

            <div className="max-w-md space-y-3 pb-6">
              <p className="text-h2 font-bold tracking-tight">{slide.headline}</p>
              <p className="text-body text-white/85">{slide.subtext}</p>
            </div>
          </div>
        </div>
      ))}

      <div className="absolute bottom-8 right-8 z-20 flex gap-2">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIndex(i)}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === index
                ? "w-6 bg-neutral-white"
                : "w-1.5 bg-white/50 hover:bg-white/80"
            )}
          />
        ))}
      </div>
    </div>
  );
}
