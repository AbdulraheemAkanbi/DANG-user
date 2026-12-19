"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useResendEmailVerificationMutation,
  useVerifyEmailMutation,
} from "@/app/signup/api-requests/email-verification";
import {
  useSendMemberPhoneOtpMutation,
  useVerifyMemberPhoneOtpMutation,
} from "@/app/verify-account/request";
import { useAuthSession } from "@/app/signin/request";
import { AUTH_ACCESS_COOKIE } from "@/lib/auth/cookies";
import { getCookie } from "cookies-next";
import { navigateForUser } from "@/lib/auth/navigate-after-auth";
import {
  userNeedsEmailVerification,
  userNeedsPhoneVerification,
  userNeedsVerification,
} from "@/lib/auth/post-auth";
import { authDataFromUser } from "@/lib/auth/user-to-auth-data";
import { AuthShell } from "./auth-shell";
import { AuthSlider } from "./auth-slider";
import { OtpStep } from "./steps/otp-step";
import { VerifyMethodStep } from "./steps/verify-method-step";
import type { SignupMethod } from "./types";
import { handleApiError } from "@/lib/api-error";
import { useStepper } from "./use-stepper";

type VerifyStep = "method" | "otp";

export function VerifyAccountFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const { data: user, isPending, isError, refetch } = useAuthSession();

  const needsEmail = user ? userNeedsEmailVerification(user) : false
  const needsPhone = user ? userNeedsPhoneVerification(user) : false

  const { step, goTo, goBack } = useStepper<VerifyStep>("method")
  const autoStarted = React.useRef(false)
  const [channel, setChannel] = React.useState<SignupMethod>("email")
  const [otpError, setOtpError] = React.useState<string | null>(null)
  const [resendNotice, setResendNotice] = React.useState<string | null>(null)
  const [resendCooldown, setResendCooldown] = React.useState(28)

  const verifyEmail = useVerifyEmailMutation()
  const resendEmail = useResendEmailVerificationMutation()
  const sendPhoneOtp = useSendMemberPhoneOtpMutation()
  const verifyPhoneOtp = useVerifyMemberPhoneOtpMutation()

  const otpData = React.useMemo(
    () => (user ? authDataFromUser(user) : null),
    [user],
  )

  React.useEffect(() => {
    if (!user || isPending) return
    if (!userNeedsVerification(user)) {
      navigateForUser(router, user, nextPath)
      return
    }
  }, [user, isPending, router, nextPath])

  async function startEmailOtp() {
    setChannel("email")
    setOtpError(null)
    try {
      await resendEmail.mutateAsync()
      setResendCooldown(28)
      goTo("otp")
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not send email code.",
        setError: setOtpError,
      })
    }
  }

  async function startPhoneOtp() {
    if (!user?.phone) return
    setChannel("phone")
    setOtpError(null)
    try {
      await sendPhoneOtp.mutateAsync(user.phone)
      setResendCooldown(28)
      goTo("otp")
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not send SMS code.",
        setError: setOtpError,
      })
    }
  }

  async function handleResend() {
    setOtpError(null)
    setResendNotice(null)
    try {
      if (channel === "email") {
        const result = await resendEmail.mutateAsync()
        if (result.alreadyVerified) {
          const refreshed = await refetch()
          if (refreshed.data) navigateForUser(router, refreshed.data, nextPath)
          return
        }
        setResendCooldown(28)
        setResendNotice("We sent a new code to your email.")
      } else if (user?.phone) {
        await sendPhoneOtp.mutateAsync(user.phone)
        setResendCooldown(28)
        setResendNotice("We sent a new code to your phone.")
      }
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not resend the code.",
        setError: setOtpError,
      })
    }
  }

  React.useEffect(() => {
    if (!user || isPending || autoStarted.current) return
    const emailOnly =
      userNeedsEmailVerification(user) && !userNeedsPhoneVerification(user)
    const phoneOnly =
      userNeedsPhoneVerification(user) && !userNeedsEmailVerification(user)
    if (!emailOnly && !phoneOnly) return
    autoStarted.current = true
    if (emailOnly) void startEmailOtp()
    else void startPhoneOtp()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, isPending])

  async function handleVerified(code: string) {
    if (!user) return
    setOtpError(null)
    try {
      if (channel === "email") {
        await verifyEmail.mutateAsync(code)
      } else if (user.phone) {
        await verifyPhoneOtp.mutateAsync({ phone: user.phone, code })
      }
      const refreshed = await refetch()
      const nextUser = refreshed.data ?? user
      if (userNeedsVerification(nextUser)) {
        setResendNotice("Verified. Finish the other step if needed.")
        if (userNeedsEmailVerification(nextUser) && userNeedsPhoneVerification(nextUser)) {
          goTo("method")
        } else {
          setChannel(userNeedsEmailVerification(nextUser) ? "email" : "phone")
          void (userNeedsEmailVerification(nextUser) ? startEmailOtp() : startPhoneOtp())
        }
        return
      }
      navigateForUser(router, nextUser, nextPath)
    } catch (error) {
      handleApiError(error, {
        fallback: "That code didn’t work. Try again.",
        setError: setOtpError,
      })
    }
  }

  if (!getCookie(AUTH_ACCESS_COOKIE)) {
    router.replace("/signin")
    return null
  }

  if (isPending || !user) {
    return (
      <AuthShell slider={<AuthSlider />}>
        <div className="h-64 animate-pulse rounded-xl bg-neutral-surface" />
      </AuthShell>
    )
  }

  if (isError) {
    return (
      <AuthShell slider={<AuthSlider />}>
        <p className="text-sm text-error">Sign in again to verify your account.</p>
      </AuthShell>
    )
  }

  if (!otpData) return null

  return (
    <AuthShell slider={<AuthSlider />}>
      <div key={step} className="animate-in fade-in duration-300">
        {step === "method" ? (
          <>
            {otpError ? (
              <p className="mb-4 text-sm text-error">{otpError}</p>
            ) : null}
            <VerifyMethodStep
              onBack={() => router.push("/signin")}
              onEmail={() => void startEmailOtp()}
              onPhone={() => void startPhoneOtp()}
              showEmail={needsEmail}
              showPhone={needsPhone}
            />
          </>
        ) : (
          <OtpStep
            data={{ ...otpData, signupMethod: channel }}
            heading="Verify your account"
            verifyLabel="Verify and continue"
            onBack={() => {
              if (needsEmail && needsPhone) goBack("method")
              else router.push("/signin")
            }}
            onVerified={(code) => void handleVerified(code)}
            onDifferentMethod={() => goTo("method")}
            onResend={() => void handleResend()}
            isSubmitting={verifyEmail.isPending || verifyPhoneOtp.isPending}
            submitError={otpError}
            resendNotice={resendNotice}
            resendCooldownSeconds={resendCooldown}
            isResending={resendEmail.isPending || sendPhoneOtp.isPending}
          />
        )}
      </div>
    </AuthShell>
  )
}