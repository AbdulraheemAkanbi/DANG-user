"use client";

import * as React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

type SistersEmptySuggestionsProps = {
  className?: string;
  compact?: boolean;
  interest?: string;
};

export const SistersEmptySuggestions = React.memo(
  function SistersEmptySuggestions({
    className,
    compact,
    interest,
  }: SistersEmptySuggestionsProps) {
    const filtered = Boolean(interest?.trim());
    return (
      <EmptyState
        compact={compact}
        className={cn(className)}
        icon={Sparkles}
        title={
          filtered
            ? `No ${interest} suggestions right now`
            : "No suggestions right now"
        }
        description={
          filtered
            ? "Try All interests or search by name to find sisters in DANG."
            : "We will surface sisters based on who you follow and your Spaces. Check back soon or search by name."
        }
        actions={
          <Button
            asChild
            variant="outline"
            className="rounded-full font-bold"
          >
            <Link href="/sisters-near-you/search">Search people</Link>
          </Button>
        }
      />
    );
  },
);