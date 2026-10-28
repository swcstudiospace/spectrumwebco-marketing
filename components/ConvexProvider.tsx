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
// Note: the first component to call useQuery/useMutation must handle the
// brief unprovided window (none exists yet — intake runs server-side).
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
        } catch {
          // Unconfigured or unreachable Convex never breaks the page.
        }
      })
      .catch(() => {});
    return () => {
      live = false;
      setReady(null);
      client?.close().catch(() => {});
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
