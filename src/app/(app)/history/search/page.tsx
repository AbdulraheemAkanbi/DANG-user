import { Suspense } from "react";

import { HistorySearchView } from "@/components/history/history-search-view";

export default function HistorySearchPage() {
  return (
    <Suspense fallback={null}>
      <HistorySearchView />
    </Suspense>
  );
}