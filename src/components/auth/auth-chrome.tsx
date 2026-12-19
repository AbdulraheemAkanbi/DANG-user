import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SIGNUP_ONBOARDING_STEPS, type SignupStep } from "./types";

type AuthBackButtonProps = {
  onClick: () => void;
  className?: string;
};

export function AuthBackButton({ onClick, className }: AuthBackButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      onClick={onClick}
      aria-label="Go back"
      className={cn(
        "rounded-full border-neutral-border bg-neutral-white shadow-sm",
        className
      )}
    >
      <ArrowLeft className="size-4" />
    </Button>
  );
}

type AuthProgressProps = {
  step: SignupStep;
  className?: string;
};

export function AuthProgress({ step, className }: AuthProgressProps) {
  const index = SIGNUP_ONBOARDING_STEPS.indexOf(step);
  if (index < 0) return null;

  const value = ((index + 1) / SIGNUP_ONBOARDING_STEPS.length) * 100;

  return (
    <div
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-neutral-surface",
        className
      )}
    >
      <div
        className="h-full rounded-full bg-primary-500 transition-all duration-300"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

type AuthPanelProps = {
  children: ReactNode;
  className?: string;
  topLeft?: ReactNode;
  topRight?: ReactNode;
  footer?: ReactNode;
};

export function AuthPanel({
  children,
  className,
  topLeft,
  topRight,
  footer,
}: AuthPanelProps) {
  return (
    <div className="flex min-h-screen flex-col px-6 py-6 sm:px-10 md:px-12">
      {(topLeft || topRight) && (
        <div className="mb-6 flex w-full items-center justify-between gap-4">
          <div>{topLeft}</div>
          <div>{topRight}</div>
        </div>
      )}

      <div
        className={cn(
          "mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center",
          className
        )}
      >
        {children}
      </div>

      {footer ? (
        <div className="mx-auto mt-8 w-full max-w-[440px] text-center text-body-sm text-neutral-secondary">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

type AuthFooterLinkProps = {
  prompt: string;
  actionLabel: string;
  href?: string;
  onAction?: () => void;
};

export function AuthFooterLink({
  prompt,
  actionLabel,
  href,
  onAction,
}: AuthFooterLinkProps) {
  return (
    <p>
      {prompt}{" "}
      {href ? (
        <Link
          href={href}
          className="font-bold text-primary-500 hover:text-primary-600"
        >
          {actionLabel}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onAction}
          className="font-bold text-primary-500 hover:text-primary-600"
        >
          {actionLabel}
        </button>
      )}
    </p>
  );
}
