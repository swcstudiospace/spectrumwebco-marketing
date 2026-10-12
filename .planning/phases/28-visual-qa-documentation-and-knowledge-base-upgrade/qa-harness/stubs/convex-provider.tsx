import type { ReactNode } from "react";

// ConvexProvider stub for the harness. LiveCompanionDraft renders OfflineDraft
// until the Convex client reports ready, so the harness drives the ready path
// here: ready unless ?offline=1 (the real provider would stay unready with an
// empty CONVEX_URL and the live states would never render).
export function useConvexReady(): boolean {
  return new URLSearchParams(window.location.search).get("offline") !== "1";
}

export function ConvexClientProvider({ children }: { children: ReactNode }): ReactNode {
  return children;
}
