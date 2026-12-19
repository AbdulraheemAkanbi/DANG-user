import { Suspense } from "react";

import { ChallengesHowItWorksView } from "@/components/challenges/challenges-how-it-works-view";

export default function ChallengesHowItWorksPage() {
  return (
    <Suspense fallback={null}>
      <ChallengesHowItWorksView />
    </Suspense>
  );
}