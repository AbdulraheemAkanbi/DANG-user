import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      label,
      required,
      error,
      hint,
      id,
      containerClassName,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const describedBy = error
      ? `${inputId}-error`
      : hint
        ? `${inputId}-hint`
        : undefined;

    return (
      <div className={cn("flex w-full flex-col gap-2", containerClassName)}>
        {label ? (
          <label
            htmlFor={inputId}
            className="text-label font-medium text-neutral-dark"
          >
            {label}
            {required ? (
              <span className="ml-0.5 text-error" aria-hidden="true">
                *
              </span>
            ) : null}
          </label>
        ) : null}

        <input
          id={inputId}
          type={type}
          ref={ref}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            "flex h-12 w-full rounded-[14px] border border-[1px] bg-neutral-white px-4 text-base text-neutral-black transition-colors",
            "placeholder:text-neutral-placeholder",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 focus-visible:border-primary-500",
            "disabled:cursor-not-allowed disabled:bg-neutral-surface disabled:opacity-60",
            error
              ? "border-error focus-visible:border-error focus-visible:ring-error/20"
              : "border-neutral-border",
            className
          )}
          {...props}
        />

        {error ? (
          <p id={`${inputId}-error`} className="text-sm text-error">
            {error}
          </p>
        ) : hint ? (
          <p
            id={`${inputId}-hint`}
            className="text-sm text-neutral-secondary"
          >
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
