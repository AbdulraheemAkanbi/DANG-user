"use client";

import { useRouter } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { AuthSlider } from "@/components/auth/auth-slider";
import { LandingStep } from "@/components/auth/steps/landing-step";

export default function HomePage() {
  const router = useRouter();

  return (
    <AuthShell slider={<AuthSlider />}>
      <LandingStep
        onGetStarted={() => router.push("/signup")}
        onSignIn={() => router.push("/signin")}
      />
    </AuthShell>
  );
}
