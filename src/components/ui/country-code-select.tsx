"use client";

import * as React from "react";
import { ChevronDown, Search } from "lucide-react";

import {
  getCountryByIso,
  searchCountries,
  type Country,
} from "@/lib/countries";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type CountryCodeSelectProps = {
  value: string;
  onChange: (country: Country) => void;
  className?: string;
  disabled?: boolean;
};

export function CountryCodeSelect({
  value,
  onChange,
  className,
  disabled,
}: CountryCodeSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const selected = getCountryByIso(value);
  const results = React.useMemo(() => searchCountries(query), [query]);

  React.useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label="Select country code"
          className={cn(
            "flex h-12 shrink-0 items-center gap-2 rounded-[14px] border border-[1px] border-neutral-border bg-neutral-white px-3 text-body-sm text-neutral-black transition-colors",
            "hover:bg-neutral-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 focus-visible:border-primary-500",
            "disabled:cursor-not-allowed disabled:opacity-60",
            open && "border-primary-500 ring-2 ring-primary-500/30",
            className
          )}
        >
          <span className="text-base leading-none" aria-hidden="true">
            {selected.flag}
          </span>
          <span className="font-medium">{selected.dialCode}</span>
          <ChevronDown
            className={cn(
              "size-4 text-neutral-placeholder transition-transform",
              open && "rotate-180"
            )}
          />
        </button>
      </PopoverTrigger>

      <PopoverContent className="w-[min(100vw-2rem,20rem)] p-2" align="start">
        <p className="px-3 pb-2 pt-1 text-label font-medium text-primary-500">
          Country code
        </p>

        <div className="relative mb-2 px-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search country"
            className="h-10 w-full rounded-xl border border-neutral-border bg-neutral-white pl-9 pr-3 text-body-sm outline-none placeholder:text-neutral-placeholder focus:border-primary-500"
          />
        </div>

        <ul className="max-h-72 space-y-1 overflow-y-auto">
          {results.length === 0 ? (
            <li className="px-3 py-4 text-center text-body-sm text-neutral-secondary">
              No countries found
            </li>
          ) : (
            results.map((country) => {
              const isSelected = country.iso === selected.iso;
              return (
                <li key={country.iso}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(country);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors",
                      isSelected
                        ? "bg-primary-50 text-primary-600"
                        : "text-neutral-dark hover:bg-neutral-surface"
                    )}
                  >
                    <span className="text-base leading-none" aria-hidden="true">
                      {country.flag}
                    </span>
                    <span
                      className={cn(
                        "flex-1 text-body-sm",
                        isSelected ? "font-medium" : "font-normal"
                      )}
                    >
                      {country.name}
                    </span>
                    <span
                      className={cn(
                        "text-body-sm",
                        isSelected ? "font-medium" : "text-neutral-secondary"
                      )}
                    >
                      {country.dialCode}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
