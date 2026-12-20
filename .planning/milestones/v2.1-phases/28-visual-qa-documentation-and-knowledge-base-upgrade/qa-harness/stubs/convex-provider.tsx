import { useEffect, useState, type ReactNode } from "react";

// ConvexProvider stub for the harness. LiveCompanionDraft renders OfflineDraft
// until the Convex client reports ready, so the harness drives the ready path
// here: ready unless ?offline=1 (the real provider would stay unready with an
// empty CONVEX_URL and the live states would never render).
//
// With ?lateprovider=1 the stub mirrors the real provider's lazy-client swap:
// children first render without the outer wrapper and with ready false, then
// after a short delay an outer provider-like wrapper (no DOM of its own)
// mounts around them with ready true, so React remounts the subtree exactly
// as the production remount does. Default behaviour is unchanged.
const LATE_FLAG = "lateprovider";

export function useConvexReady(): boolean {
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get(LATE_FLAG) !== "1") return;
    const t = setTimeout(() => setLate(true), 500);
    return () => clearTimeout(t);
  }, []);
  if (new URLSearchParams(window.location.search).get(LATE_FLAG) !== "1") {
    return new URLSearchParams(window.location.search).get("offline") !== "1";
  }
  return late;
}

// Stands in for the real convex/react Provider: renders no DOM itself, but
// its arrival changes the tree shape so the wrapped subtree remounts.
function LateOuter({ children }: { children: ReactNode }): ReactNode {
  return <>{children}</>;
}

export function ConvexClientProvider({ children }: { children: ReactNode }): ReactNode {
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get(LATE_FLAG) !== "1") return;
    const t = setTimeout(() => setLate(true), 500);
    return () => clearTimeout(t);
  }, []);
  if (late) return <LateOuter>{children}</LateOuter>;
  return children;
}
