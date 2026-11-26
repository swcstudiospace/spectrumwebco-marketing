---
library: TanStack Form
source: https://tanstack.com/form/latest
access_date: 2026-11-23
licence: MIT
version: 1.33.5 (npm)
---

# Form — concept in one line

Headless, type-safe forms with validation wired to accessible errors. `/book` + `/contact` already have Zod schemas — Form reuses them.

## When to use / when not to

Use for `/book` (BookingFlow), `/contact`, newsletter, login. Not for search filters (Pacer) or table filters (Table).

## Minimal example

```tsx
"use client";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
const schema = z.object({ email: z.string().email() });
export function ContactForm() {
  const form = useForm({ defaultState: { values: { email: "" } }, onSubmit: async ({ value }) => { await fetch("/api/contact", { method: "POST", body: JSON.stringify(value) }); } });
  return (
    <form onSubmit={e => { e.preventDefault(); form.handleSubmit(); }}>
      <label htmlFor="email">Email</label>
      <form.Field name="email" validators={{ onChange: schema.shape.email }}>
        {f => <>
          <input id="email" name={f.name} type="email" value={f.state.value} onBlur={f.handleBlur} onChange={e => f.handleChange(e.target.value)} aria-invalid={f.state.meta.errors.length > 0} aria-describedby="email-err" />
          {f.state.meta.errors.length > 0 && <p id="email-err" role="alert">{String(f.state.meta.errors[0])}</p>}
        </>}
      </form.Field>
      <button type="submit">Send</button>
    </form>
  );
}
```

## Pitfalls / a11y

Error text must be linked via `aria-describedby`, visible, keyboard reachable. Never rely on colour alone. Keep Zod as single validation source.

## Perf

Field-level updates (not whole-form re-renders). Small bundle.
