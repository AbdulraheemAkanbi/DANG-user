"use client";

import { Mail, Smartphone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AuthBackButton, AuthPanel } from "../auth-chrome";

type VerifyMethodStepProps = {
  onBack: () => void;
  onEmail: () => void;
  onPhone: () => void;
  showEmail: boolean;
  showPhone: boolean;
};

export function VerifyMethodStep({
  onBack,
  onEmail,
  onPhone,
  showEmail,
  showPhone,
}: VerifyMethodStepProps) {
  return (
    <AuthPanel topLeft={<AuthBackButton onClick={onBack} />}>
      <div className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-h2 text-neutral-black">Verify your account</h1>
          <p className="text-body text-neutral-secondary">
            Pick how you want to receive your 6-digit code.
          </p>
        </div>

        <div className="space-y-3">
          {showEmail ? (
            <Button
              variant="option-solid"
              className="w-full justify-center"
              onClick={onEmail}
            >
              <Mail className="size-4" />
              Code to my email
            </Button>
          ) : null}
          {showPhone ? (
            <Button
              variant="option"
              className="w-full justify-center"
              onClick={onPhone}
            >
              <Smartphone className="size-4" />
              Code to my phone
            </Button>
          ) : null}
        </div>
      </div>
    </AuthPanel>
  );
}