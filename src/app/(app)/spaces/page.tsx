import { Suspense } from "react";

import { SpacesDirectory } from "@/components/spaces/spaces-directory";

export default function SpacesPage() {
  return (
    <Suspense fallback={null}>
      <SpacesDirectory />
    </Suspense>
  );
}