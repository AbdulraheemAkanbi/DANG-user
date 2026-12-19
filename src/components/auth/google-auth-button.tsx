"use client";

import * as React from "react";
import {
  GoogleLogin,
  useGoogleOneTapLogin,
} from "@react-oauth/google";

import { useGoogleSignInMutation } from "@/app/signin/request";
import { toastApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/button";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.56c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.77c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function GoogleAuthButtonConfigured({
  enableOneTap,
}: {
  enableOneTap: boolean;
}) {
  const googleSignIn = useGoogleSignInMutation();
  const [error, setError] = React.useState<string | null>(null);

  const handleCredential = React.useCallback(
    (credential?: string) => {
      if (!credential) {
        setError("Google did not return a sign-in token.");
        return;
      }
      setError(null);
      googleSignIn.mutate(
        { idToken: credential },
        {
          onError: (err) => {
            const message = toastApiError(
              err,
              "Google sign-in failed. Try email instead.",
            );
            setError(message);
          },
        },
      );
    },
    [googleSignIn],
  );

  useGoogleOneTapLogin({
    onSuccess: (response) => handleCredential(response.credential),
    onError: () => undefined,
    disabled: !enableOneTap,
  });

  return (
    <div className="space-y-2">
      <div className="relative w-full">
        <Button
          variant="option"
          className="pointer-events-none w-full justify-center"
          type="button"
          disabled={googleSignIn.isPending}
        >
          <GoogleIcon className="size-5" />
          {googleSignIn.isPending ? "Signing in…" : "Continue with Google"}
        </Button>
        <div className="absolute inset-0 opacity-[0.01]">
          <GoogleLogin
            onSuccess={(response) => handleCredential(response.credential)}
            onError={() => setError("Google sign-in was cancelled.")}
            size="large"
            width="400"
            text="continue_with"
            shape="rectangular"
          />
        </div>
      </div>
      {error ? <p className="text-center text-sm text-error">{error}</p> : null}
    </div>
  );
}

type GoogleAuthButtonProps = {
  enableOneTap?: boolean;
};

export function GoogleAuthButton({
  enableOneTap = false,
}: GoogleAuthButtonProps) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  if (!clientId) {
    return (
      <Button variant="option" className="w-full justify-center" type="button" disabled>
        <GoogleIcon className="size-5" />
        Continue with Google
      </Button>
    );
  }

  return <GoogleAuthButtonConfigured enableOneTap={enableOneTap} />;
}