import { Suspense } from "react";

import { OnboardingResumeFlow } from "@/components/auth/onboarding-resume-flow";

export default function OnboardingPage() {
  return (
    <Suspense fallback={null}>
      <OnboardingResumeFlow />
    </Suspense>
  );
}