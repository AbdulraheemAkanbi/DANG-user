import { Suspense } from "react";

import { VerifyAccountFlow } from "@/components/auth/verify-account-flow";

export default function VerifyAccountPage() {
  return (
    <Suspense fallback={null}>
      <VerifyAccountFlow />
    </Suspense>
  );
}