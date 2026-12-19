"use client";

import * as React from "react";

export function useStepper<T extends string>(initial: T) {
  const [step, setStep] = React.useState<T>(initial);
  const [, setHistory] = React.useState<T[]>([]);

  function goTo(next: T) {
    setHistory((prev) => [...prev, step]);
    setStep(next);
  }

  function goBack(fallback: T) {
    setHistory((prev) => {
      if (prev.length === 0) {
        setStep(fallback);
        return prev;
      }
      const copy = [...prev];
      const previous = copy.pop()!;
      setStep(previous);
      return copy;
    });
  }

  function reset(next: T = initial) {
    setHistory([]);
    setStep(next);
  }

  return { step, goTo, goBack, reset, setStep };
}
