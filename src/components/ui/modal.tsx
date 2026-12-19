"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  showClose?: boolean;
  /** Wider modal for create-post style layouts */
  size?: "sm" | "md" | "lg";
};

const sizeMap = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
} as const;

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
  showClose = true,
  size = "md",
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-neutral-border bg-neutral-white p-5 shadow-xl outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            "max-h-[min(90vh,720px)] overflow-y-auto",
            sizeMap[size],
            className
          )}
        >
          {(title || showClose) && (
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                {title ? (
                  <Dialog.Title className="text-lg font-semibold text-neutral-black">
                    {title}
                  </Dialog.Title>
                ) : (
                  <Dialog.Title className="sr-only">Dialog</Dialog.Title>
                )}
                {description ? (
                  <Dialog.Description className="mt-1 text-sm text-neutral-muted">
                    {description}
                  </Dialog.Description>
                ) : null}
              </div>
              {showClose ? (
                <Dialog.Close
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-muted transition-colors hover:bg-neutral-surface hover:text-neutral-black"
                  aria-label="Close"
                >
                  <X className="size-4" />
                </Dialog.Close>
              ) : null}
            </div>
          )}
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
