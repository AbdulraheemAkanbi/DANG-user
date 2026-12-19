"use client";

import * as React from "react";
import { WifiOff } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";

type SistersSectionErrorProps = {
  error: unknown;
  title: string;
  fallbackDescription?: string;
  className?: string;
  compact?: boolean;
};

export const SistersSectionError = React.memo(function SistersSectionError({
  error,
  title,
  fallbackDescription = "Try again in a moment.",
  className,
  compact = true,
}: SistersSectionErrorProps) {
  return (
    <EmptyState
      compact={compact}
      className={cn(className)}
      icon={WifiOff}
      title={title}
      description={getApiErrorMessage(error, fallbackDescription)}
    />
  );
});