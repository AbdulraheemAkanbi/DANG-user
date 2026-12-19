import { Suspense } from "react";

import { LifestyleTesterApplyView } from "@/components/lifestyle/lifestyle-tester-apply-view";

export default function LifestyleTesterApplyPage() {
  return (
    <Suspense fallback={null}>
      <LifestyleTesterApplyView />
    </Suspense>
  );
}