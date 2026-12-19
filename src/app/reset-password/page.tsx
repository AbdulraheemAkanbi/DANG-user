import { Suspense } from "react";

import { ResetPasswordLinkFlow } from "@/components/auth/reset-password-link-flow";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordLinkFlow />
    </Suspense>
  );
}