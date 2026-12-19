import { Suspense } from "react";

import { SigninFlow } from "@/components/auth/signin-flow";

export default function SigninPage() {
  return (
    <Suspense fallback={null}>
      <SigninFlow />
    </Suspense>
  );
}