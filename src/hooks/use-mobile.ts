import { useSyncExternalStore } from "react";

const mobileQuery = "(max-width: 767px)";

function subscribeToMobileQuery(listener: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

function getMobileSnapshot() {
  return window.matchMedia(mobileQuery).matches;
}

export function useIsMobile() {
  return useSyncExternalStore(subscribeToMobileQuery, getMobileSnapshot, () => false);
}
