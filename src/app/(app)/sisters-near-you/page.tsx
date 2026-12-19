import * as React from "react";
import { Suspense } from "react";

import { SistersHubView } from "@/components/sisters/sisters-hub-view";

export default function SistersNearYouPage() {
  return (
    <Suspense fallback={null}>
      <SistersHubView />
    </Suspense>
  );
}