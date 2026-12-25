export type HomeFeedTab = "hub" | "for-you" | "following";

let activeTab: HomeFeedTab = "hub";
const listeners = new Set<() => void>();

export function getHomeFeedTab(): HomeFeedTab {
  return activeTab;
}

export function setHomeFeedTab(tab: HomeFeedTab) {
  const changed = activeTab !== tab;
  activeTab = tab;
  if (changed) listeners.forEach((fn) => fn());
}

export function subscribeHomeFeedTab(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}