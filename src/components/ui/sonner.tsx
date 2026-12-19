"use client";

import type { ComponentProps } from "react";
import { Toaster as Sonner } from "sonner";

type ToasterProps = ComponentProps<typeof Sonner>;

export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-neutral-white group-[.toaster]:text-neutral-black group-[.toaster]:border-neutral-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-neutral-secondary",
          actionButton:
            "group-[.toast]:bg-primary-500 group-[.toast]:text-neutral-white",
          cancelButton:
            "group-[.toast]:bg-neutral-surface group-[.toast]:text-neutral-dark",
        },
      }}
      {...props}
    />
  );
}