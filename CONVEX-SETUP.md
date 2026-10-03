# Convex setup (swc-site)

Human steps to bring the Convex store online. Code is already wired;
these steps connect a deployment and expose it to the app.

## 1. Install + init (orchestrator owns `package.json`)

```bash
npm install convex
npx convex dev
```

`npx convex dev` creates the project, generates `convex/_generated/`,
and prompts for a deployment name. Keep the defaults.

Deploy keys are per deployment, not per project. In the Convex
dashboard, switch the environment picker (top-left) to **Production**
first — a key minted while viewing Preview only works for preview
deployments, which is why a preview-only key is rejected for
production. Then Settings → Deploy Key → generate, and store it as
`CONVEX_DEPLOY_KEY` on the matching Vercel environment (Production
key → Production env, Preview key → Preview env).

Set on the project (Production + Preview as needed):

| Var | Where | Purpose |
| --- | --- | --- |
| `CONVEX_DEPLOYMENT` | Server | Lets `npx convex deploy` target the right deployment in CI |
| `NEXT_PUBLIC_CONVEX_URL` | Public | Client provider (`components/ConvexProvider.tsx`) + server fallback |
| `CONVEX_URL` (optional) | Server-only | Preferred by `lib/convex/server.ts`; falls back to `NEXT_PUBLIC_CONVEX_URL` |

Copy the `NEXT_PUBLIC_CONVEX_URL` value from the Convex dashboard
(Settings → URL) after `npx convex dev`.

## 3. Mount the provider (orchestrator)

`components/ConvexProvider.tsx` exports `ConvexClientProvider`.
Wrap the app body in `app/layout.tsx`:

```tsx
import { ConvexClientProvider } from "@/components/ConvexProvider";

// inside <body>:
<ConvexClientProvider>{children}</ConvexClientProvider>
```

When `NEXT_PUBLIC_CONVEX_URL` is unset the provider renders children
without a client, so previews without Convex still work.

## 4. Verify

1. Submit the contact form → new `intakeEvents` row with `kind: "contact"`.
2. Subscribe to the newsletter → row with `kind: "newsletter"`.
3. Convex dashboard → Data → `intakeEvents` / `inboundEmails`.

## Notes

- API routes call fire-and-forget `recordIntake(kind, payload)` after the
  existing success path. Responses and error paths are unchanged; a
  down/unconfigured Convex never fails a user request.
- Gmail slice owns `inboundEmails` via `convex/inbound.ts:recordInbound`
  (idempotent on `messageId`).
- Never commit `.env.local` or deployment URLs.
