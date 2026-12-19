"use client";

import * as React from "react";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

type SearchPeopleEmptyProps = {
  onClearSearch: () => void;
  className?: string;
  compact?: boolean;
};

export const SearchPeopleEmpty = React.memo(function SearchPeopleEmpty({
  onClearSearch,
  className,
  compact,
}: SearchPeopleEmptyProps) {
  return (
    <EmptyState
      compact={compact}
      className={cn(className)}
      icon={Search}
      title="No one called that"
      description="Check the spelling, or try her handle instead of her name. Handles start with an @."
      actions={
        <Button
          type="button"
          variant="outline"
          className="rounded-full font-bold"
          onClick={onClearSearch}
        >
          Clear search
        </Button>
      }
    />
  );
});