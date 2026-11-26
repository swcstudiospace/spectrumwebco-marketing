---
library: TanStack Table
source: https://tanstack.com/table/latest
access_date: 2026-11-23
licence: MIT
version: 9.3.1 (npm)
---

# Table — concept in one line

Headless table/grid: TanStack owns sorting/filtering/pagination, you own markup + existing CSS.

## When to use / when not to

Use for `/tools` directory + case-study indexes (sortable columns). Not for article cards (use listings + Virtual).

## Minimal example

```tsx
"use client";
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
const helper = createColumnHelper<{ name: string; slug: string }>();
const columns = [helper.accessor("name", { header: "Tool" }), helper.accessor("slug", { header: "Page" })];
export function ToolsTable({ data }: { data: { name: string; slug: string }[] }) {
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });
  return (
    <table>
      <thead>{table.getHeaderGroups().map(hg => <tr key={hg.id}>{hg.headers.map(h => <th key={h.id} scope="col">{flexRender(h.column.columnDef.header, h.getContext())}</th>)}</tr>)}</thead>
      <tbody>{table.getRowModel().rows.map(r => <tr key={r.id}>{r.getVisibleCells().map(c => <td key={c.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</td>)}</tr>)}</tbody>
    </table>
  );
}
```

## Pitfalls / a11y

Always `scope="col"` on headers. Keep existing card/table CSS; headless means no style regression. Sort buttons need keyboard focus visible.

## Perf

Client-side sort avoids round-trips. Virtualize only if rows > ~100 (pair with Virtual).
