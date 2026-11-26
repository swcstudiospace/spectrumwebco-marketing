---
library: TanStack Query
source: https://tanstack.com/query/latest
access_date: 2026-11-23
licence: MIT
version: 5.108.4 (npm)
---

# Query — concept in one line

Server-state cache in the client: fetch once, dedupe, refetch on invalidate. Marketing listings (news/blog/tools) repeat fetches; Query holds them.

## When to use / when not to

Use for Supabase/Convex reads from client components (`app/news`, `app/blog`, `app/tools`, `app/account`). Do not use for static SSG content or one-off forms — plain `fetch` suffices.

## Minimal example (matches this site)

Server component fetches initial page (unchanged). Client wrapper:

```tsx
"use client";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
const qc = new QueryClient();
export function NewsList({ slug }: { slug: string }) {
  return <QueryClientProvider client={qc}><Inner slug={slug} /></QueryClientProvider>;
}
function Inner({ slug }: { slug: string }) {
  const q = useQuery({ queryKey: ["news", slug], queryFn: () => fetch(`/api/news?slug=${slug}`).then(r => r.json()) });
  if (q.isLoading) return <p>Loading…</p>;
  if (q.isError) return <p role="alert">Could not load — retry</p>;
  return <ul>{q.data.map((n: { title: string }) => <li key={n.title}>{n.title}</li>)}</ul>;
}
```

## Pitfalls

- Don't put QueryClient in server component. Don't cache empty results as success. Keep `staleTime` small for CMS listings; error state must stay readable.

## Perf

Cache cuts repeat `/api/news` hits during client nav. Small client cost (~13kB gz, verify with Rsdoctor). No visual change.
