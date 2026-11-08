"use client";

import { createContext, useContext, useEffect, useState, type ComponentType, type ReactNode } from "react";
import type { ConvexReactClient } from "convex/react";

const ConvexReadyContext = createContext<boolean>(false);

export function useConvexReady(): boolean {
  return useContext(ConvexReadyContext);
}

// The Convex client module loads after hydration so it never competes with
// first paint; server output is identical either way (children render
// unwrapped until the client arrives, and the provider renders no DOM).
// Anything that calls useQuery or useMutation must check useConvexReady() first: until the client loads, no Convex context exists.
export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL ?? "";
  const [ready, setReady] = useState<{
    Provider: ComponentType<{ client: ConvexReactClient; children: ReactNode }>;
    client: ConvexReactClient;
  } | null>(null);

  useEffect(() => {
    if (!url) return;
    let live = true;
    let client: ConvexReactClient | null = null;
    import("convex/react")
      .then((m) => {
        if (!live) return;
        try {
          client = new m.ConvexReactClient(url);
          setReady({ Provider: m.ConvexProvider, client });
        } catch (error) {
          // A constructor fault leaves the page up without Convex. It is logged, not thrown.
          console.error("convex client connect failed", { hop: "convex-connect", reason: error instanceof Error ? error.name : "unknown" });
        }
      })
      .catch((error: unknown) => {
        // A failed bundle load leaves the page up without Convex. It is logged, not thrown.
        console.error("convex client load failed", { hop: "convex-load", reason: error instanceof Error ? error.name : "unknown" });
      });
    return () => {
      live = false;
      setReady(null);
      client?.close().catch(() => undefined);
    };
  }, [url]);

  if (!ready) {
    return <ConvexReadyContext.Provider value={false}>{children}</ConvexReadyContext.Provider>;
  }
  const { Provider, client } = ready;
  return (
    <Provider client={client}>
      <ConvexReadyContext.Provider value={true}>{children}</ConvexReadyContext.Provider>
    </Provider>
  );
}
