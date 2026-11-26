---
library: TanStack Virtual
source: https://tanstack.com/virtual/latest
access_date: 2026-11-23
licence: MIT
version: 3.14.28 (npm)
---

# Virtual — concept in one line

Render only visible window of a long list. Listing 3x3 windows (`app/news`, `/blog`, `/guides`, `/case-studies`) append many cards on scroll.

## When to use / when not to

Use when listing rows exceed ~30. Not for <10 items (native DOM faster). Keep phone rule: one card per window.

## Minimal example

```tsx
"use client";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef } from "react";
export function NewsVirtual({ items }: { items: string[] }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const vi = useVirtualizer({ count: items.length, getScrollElement: () => parentRef.current, estimateSize: () => 280, overscan: 4 });
  return <div ref={parentRef} style={{ height: 600, overflow: "auto" }}><div style={{ height: vi.getTotalSize(), position: "relative" }}>{vi.getVirtualItems().map(vi => <article key={vi.key} style={{ position: "absolute", top: 0, left: 0, width: "100%", transform: `translateY(${vi.start}px)` }}>{items[vi.index]}</article>)}</div></div>;
}
```

## Pitfalls / a11y

Focus must survive windowing (keep `overscan >= 2`). `prefers-reduced-motion`: disable smooth scroll into window. Total height must be spacer DOM so scrollbars stay correct.

## Perf

DOM nodes drop from hundreds to ~10. Measure scroll jank with Rsdoctor + manual XPS scroll check.
