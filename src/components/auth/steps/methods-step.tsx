"use client";

import { Mail, Smartphone } from "lucide-react";

import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { Button } from "@/components/ui/button";
import {
  AuthBackButton,
  AuthFooterLink,
  AuthPanel,
} from "../auth-chrome";

type MethodsStepProps = {
  mode: "join" | "welcome-back";
  onBack: () => void;
  onEmail: () => void;
  onPhone: () => void;
  switchHref: string;
  enableGoogleOneTap?: boolean;
};

function AppleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.7 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.7 0-1.7-.7-2.8-.7-1.4 0-2.8.9-3.5 2.2-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.6 2.2 2.7 2.1 1.1-.1 1.5-.7 2.8-.7s1.7.7 2.8.7c1.2 0 1.9-1 2.6-2 .8-1.2 1.1-2.3 1.1-2.4-.1 0-2.2-.8-2.2-3.6zm-2-6.2c.6-.7 1-1.7.9-2.7-0.9.1-1.9.6-2.5 1.3-.6.6-1.1 1.6-1 2.6 1 .1 1.9-.5 2.6-1.2z"
      />
    </svg>
  );
}

export function MethodsStep({
  mode,
  onBack,
  onEmail,
  onPhone,
  switchHref,
  enableGoogleOneTap = false,
}: MethodsStepProps) {
  const isJoin = mode === "join";

  return (
    <AuthPanel
      topLeft={<AuthBackButton onClick={onBack} />}
      footer={
        <AuthFooterLink
          prompt={isJoin ? "already have an account?" : "new here?"}
          actionLabel={isJoin ? "sign in" : "create account"}
          href={switchHref}
        />
      }
    >
      <div className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-h1 text-neutral-black">
            {isJoin ? "Join the community" : "Welcome back"}
          </h1>
          <p className="text-body text-neutral-secondary">
            {isJoin
              ? "2,000+ women are already inside."
              : "We have missed you."}
          </p>
        </div>

        <div className="space-y-3">
          <Button
            variant="option-solid"
            className="w-full justify-center"
            onClick={onEmail}
          >
            <Mail className="size-4" />
            Continue with email
          </Button>
          <Button
            variant="option"
            className="w-full justify-center"
            onClick={onPhone}
          >
            <Smartphone className="size-4" />
            Continue with phone
          </Button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-border" />
            </div>
            <div className="relative flex justify-center text-body-sm">
              <span className="bg-neutral-background px-3 text-neutral-placeholder">
                or
              </span>
            </div>
          </div>

          <Button variant="option" className="w-full justify-center" type="button">
            <AppleIcon className="size-4" />
            Continue with Apple
          </Button>
          <GoogleAuthButton enableOneTap={enableGoogleOneTap} />
        </div>

        <p className="text-center text-caption leading-relaxed text-neutral-placeholder">
          By continuing you agree to DANG&apos;s{" "}
          <span className="text-primary-500">Terms of Service</span> and{" "}
          <span className="text-primary-500">Privacy Policy</span>.
        </p>
      </div>
    </AuthPanel>
  );
}
