import { Suspense } from "react";

import { ChallengesPointsView } from "@/components/challenges/challenges-points-view";

export default function ChallengesPointsPage() {
  return (
    <Suspense fallback={null}>
      <ChallengesPointsView />
    </Suspense>
  );
}