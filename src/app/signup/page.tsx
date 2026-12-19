import { Suspense } from "react";

import { SignupFlow } from "@/components/auth/signup-flow";

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupFlow />
    </Suspense>
  );
}
