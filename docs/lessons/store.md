---
library: TanStack Store
source: https://tanstack.com/store/latest
access_date: 2026-11-23
licence: MIT
version: 0.11.4 (npm, alpha)
---

# Store — concept in one line

Tiny framework-agnostic reactive store with framework adapters. Ming draft card + booking flow share state across components without prop drilling.

## When to use / when not to

Use for shared client state (`lib/meetings` draft, `BookingFlow` steps). Do not use for server data (Query) or URL state (router search params).

## Minimal example

```tsx
"use client";
import { Store } from "@tanstack/react-store";
import { useStore } from "@tanstack/react-store";
const draftStore = new Store({ planId: "omega", confirmed: false });
export function PlanPicker() {
  const planId = useStore(draftStore, s => s.planId);
  return <button onClick={() => draftStore.setState(s => ({ ...s, planId: "agent-substrate" }))}>Switch: {planId}</button>;
}
```

## Pitfalls

Alpha API churn — pin version. Don't store secrets or email keys. Keep glass/overlay styling unchanged.

## Perf

Near-zero bundle vs context re-renders. Selector (`s => s.planId`) prevents whole-tree updates.
