"use client";

import { QueryClient, QueryClientProvider, type QueryClientConfig } from "@tanstack/react-query";
import type { ReactNode } from "react";

// Singleton client for the /news listing data path only (see NewsFeed).
// Mounted at the root layout boundary so the provider renders no DOM and
// server-rendered HTML is unchanged. staleTime is small but non-zero so the
// listing does not refetch on remount/focus within the same session.
const queryClientConfig: QueryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 30_000,
    },
  },
};

export const queryClient = new QueryClient(queryClientConfig);

export function QueryProvider({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
