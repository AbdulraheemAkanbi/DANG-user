import { Suspense } from "react";

import { ChallengesMainView } from "@/components/challenges/challenges-main-view";

export default function ChallengesPage() {
  return (
    <Suspense fallback={null}>
      <ChallengesMainView />
    </Suspense>
  );
}