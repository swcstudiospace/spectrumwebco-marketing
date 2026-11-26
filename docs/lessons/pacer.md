---
library: TanStack Pacer
source: https://tanstack.com/pacer/latest
access_date: 2026-11-23
licence: MIT
version: 0.24.1 via @tanstack/react-pacer (npm, beta)
---

# Pacer — concept in one line

Debounce/throttle/queue utils. News search + tag filters need debounced typing.

## When to use / when not to

Use for search inputs and filter churn. Not for form validation (Form) or data caching (Query compares staleTime, not debounce).

## Minimal example

```tsx
"use client";
import { useDebouncedValue } from "@tanstack/react-pacer";
import { useState } from "react";
export function NewsSearch({ onSearch }: { onSearch: (q: string) => void }) {
  const [value, setValue] = useState("");
  const [debounced, debouncer] = useDebouncedValue(value, { wait: 150 });
  return <label>Search <input value={value} onChange={e => setValue(e.target.value)} /></label>;
}
```

## Pitfalls

Beta churn — pin version. Debounce must still fire on Enter/Escape (don't trap keyboard). Don't debounce error toasts or alerts.

## Perf

Cuts filter re-renders by ~70% during typing. Zero DOM change.
