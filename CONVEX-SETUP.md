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
| `CONVEX_DEPLOYMENT` | Server | Selects the Convex deployment for `npx convex` commands run by a developer or operator. CI does not set it: `.github/workflows/ci.yml:11-12` and `:78-81` build without `CONVEX_DEPLOY_KEY` and never run `convex deploy` |
| `NEXT_PUBLIC_CONVEX_URL` | Public | Client provider (`components/ConvexProvider.tsx`) + server fallback |
| `CONVEX_URL` (optional) | Server-only | Preferred by `lib/convex/server.ts`; falls back to `NEXT_PUBLIC_CONVEX_URL` |
| `OUTBOUND_OP_KEY` | Server-only (Vercel), **and** Convex env | Per-operation MAC key for outbound-call state mutations (`claimOutbound`, `settleOutboundClaim`, `markBridging`, `bindPhoneCall`, `finishOutbound`). Distinct from `SITE_SERVER_SECRET`. Set the same nonempty value on Vercel and in Convex (`npx convex env set OUTBOUND_OP_KEY ...`). Outbound calls fail closed until it is set. `npm run convex:env` syncs it. |
| `SITE_SERVER_SECRET` | Server-only, **and** Convex env | Shared secret the app passes to Convex. `intake:recordIntake`, `intake:recentIntake` and the inbound email mutations reject a call whose secret is missing or wrong. Set the same nonempty value in the app (Vercel) and in Convex (`npx convex env set SITE_SERVER_SECRET ...`). |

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

Check `SITE_SERVER_SECRET` is set to the same nonempty value in the app and
in Convex first. Without it every intake write is rejected and no rows appear.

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

## Region

Production runs in Sydney (`ap-southeast-2`): deployment `loyal-scorpion-703`,
`https://loyal-scorpion-703.ap-southeast-2.convex.cloud`. Regional deployments carry the
region in the URL; a URL with no region segment (the old `doting-goshawk-680`, Virginia) is
the legacy deployment. A deployment's region is fixed when it is created, so changing region
means a new deployment and a data copy, not a setting.

Moving to a new deployment (what the Virginia to Sydney move did):

1. Create the deployment in the target region and mint a **production** deploy key for it.
2. Copy the env vars across without printing them: read each with
   `npx convex env get NAME --deployment <old>` and write it with
   `npx convex env set NAME --deployment <new>`. Compare by hash, never echo a value.
   (`npx convex login` reaches every deployment on your account; no deploy key is needed.)
3. Copy the data if any tables hold rows: `npx convex export --deployment <old> --path backup.zip`,
   then `npx convex import --deployment <new> backup.zip`.
4. Point Vercel at it. `scripts/build.mjs` runs
   `convex deploy --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL`, so **the production
   `CONVEX_DEPLOY_KEY` decides which deployment a build pushes to and which URL it bakes into
   the client**. Changing only `NEXT_PUBLIC_CONVEX_URL` in Vercel does nothing.
5. Redeploy production, then check the live site's JavaScript references the new
   `*.convex.cloud` host, and that the build log shows the new deployment name.
6. Leave the old deployment untouched for a rollback window (rollback = point the key back
   and redeploy). Once you are sure, remove its secrets so a stale cron cannot act on old rows.

Notes:

- Never put `CONVEX_DEPLOY_KEY` in `.env.local`: `scripts/build.mjs` deploys whenever it is
  set, so a local build would push to that deployment.
- The Vercel **Preview** `CONVEX_DEPLOY_KEY` (set 3 Oct, not replaced in the Sydney cutover) is a preview key, so Preview builds push to preview deployments on this project, never to Sydney production. The `aimee-meeting-tools` preview is `clean-toad-847` in `aws-us-east-1`. The project's default production deployment is still Virginia `doting-goshawk-680`; Sydney `loyal-scorpion-703` is an extra production deployment (reference `sydney`, not the default). `npx convex deploy --prod` without the Sydney deploy key still targets Virginia. Dev (`coordinated-dolphin-490`) is also `aws-us-east-1`. A preview does not represent Sydney latency.
- Vercel Functions run in `syd1` (`vercel.json` `regions`, and the project `serverlessFunctionRegion`). That landed in commit `06d9740` (09:51 UTC); production builds from then on are `syd1`. Preview deployments built earlier still run in `iad1` (latest is `aimee-meeting-tools`). The next preview of current `main` will run Vercel functions in `syd1`, while its Convex preview deployment stays in Virginia, as above. Tavus does not document where its workers run, so if tool calls ever feel slow, measure the Tavus-to-site leg first.

## Deploy keys and deploy blockers (2026-10-10)

- `npx convex deploy` with an admin login targets the project's **default** production deployment (`doting-goshawk-680`), never Sydney. Target Sydney with a deploy key scoped to it: `npx convex deployment token create <name> --deployment loyal-scorpion-703` (prints `prod:loyal-scorpion-703|…`). The current Vercel Production `CONVEX_DEPLOY_KEY` is the minted key `sydney-prod-vercel`.
- `npx vercel env pull` masks Secret values as `[SENSITIVE]`, so a pulled file cannot validate `CONVEX_DEPLOY_KEY` locally; test a key with `CONVEX_DEPLOY_KEY=<key> npx convex deploy --dry-run` instead.
- `convex deploy` validates existing rows against the incoming schema: the old e2e probe row in `meetings` (fields `provisionAttempts`/`provisionTriedAt`, dropped from the schema in the v2 stack) blocked every production build for an hour with a bare `Schema validation failed`. `npx convex data` cannot delete; clear a table with `npx convex import --table meetings --replace <empty.json> --prod --deployment loyal-scorpion-703 -y` (the table held only that row).
