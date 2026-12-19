import { Suspense } from "react";

import { SistersSearchView } from "@/components/sisters/sisters-search-view";

export default function SistersSearchPage() {
  return (
    <Suspense fallback={null}>
      <SistersSearchView />
    </Suspense>
  );
}