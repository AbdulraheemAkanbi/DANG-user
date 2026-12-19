"use client";

import * as React from "react";

import { CountryCodeSelect } from "@/components/ui/country-code-select";
import { cn } from "@/lib/utils";
import type { Country } from "@/lib/countries";

export type PhoneInputProps = {
  label?: string;
  required?: boolean;
  error?: string;
  countryIso: string;
  phone: string;
  onCountryChange: (country: Country) => void;
  onPhoneChange: (phone: string) => void;
  placeholder?: string;
  containerClassName?: string;
  disabled?: boolean;
};

export function PhoneInput({
  label = "Phone number",
  required,
  error,
  countryIso,
  phone,
  onCountryChange,
  onPhoneChange,
  placeholder = "812 345 6789",
  containerClassName,
  disabled,
}: PhoneInputProps) {
  const id = React.useId();

  return (
    <div className={cn("flex w-full flex-col gap-2", containerClassName)}>
      {label ? (
        <label htmlFor={id} className="text-label font-medium text-neutral-dark">
          {label}
          {required ? (
            <span className="ml-0.5 text-error" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <div className="flex gap-2">
        <CountryCodeSelect
          value={countryIso}
          onChange={onCountryChange}
          disabled={disabled}
        />
        <input
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          disabled={disabled}
          value={phone}
          placeholder={placeholder}
          aria-invalid={Boolean(error) || undefined}
          onChange={(event) => onPhoneChange(event.target.value)}
          className={cn(
            "flex h-12 w-full rounded-[14px] border border-[1px] bg-neutral-white px-4 text-body text-neutral-black transition-colors",
            "placeholder:text-neutral-placeholder",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 focus-visible:border-primary-500",
            "disabled:cursor-not-allowed disabled:bg-neutral-surface disabled:opacity-60",
            error
              ? "border-error focus-visible:border-error focus-visible:ring-error/20"
              : "border-neutral-border"
          )}
        />
      </div>

      {error ? <p className="text-body-sm text-error">{error}</p> : null}
    </div>
  );
}
