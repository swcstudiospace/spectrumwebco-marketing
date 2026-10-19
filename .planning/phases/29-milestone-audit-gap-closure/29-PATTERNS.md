# Phase 29: Milestone Audit Gap Closure - Pattern Map

**Mapped:** 2026-10-12
**Files analyzed:** 5 plans, about 70 files (2 new routes/tests, 3 new vitest guard files, 1 optional generator, the rest modifications)
**Analogs found:** every file has an in-repo analog except the deck-PDF patcher/generator (see "No Analog Found")
**Tracked-source gate (#3645):** every analog below was verified with `git ls-files --error-unmatch`; none is a gitignored mirror. `convex/_generated/` is untracked and the user's: tests stub it with `"./_generated/api.js": async () => ({})` and never import it.

Line numbers are from the working tree on 2026-10-12 (HEAD d2983b4). Re-find by symbol if a sibling plan edited the file first.

---

## 0. Read first: traps that cut across plans

| # | Trap | Evidence | Who it bites |
|---|------|----------|--------------|
| T1 | Next.js 16.3.6: `request` is a Web `Request` (NextRequest optional), `params` is a **Promise** (`await params`), GET handlers are dynamic by default, route segment config (`export const runtime = "nodejs"`, `export const dynamic = "force-dynamic"`) is unchanged. Read from `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md` lines 20-95, 312-325, 347-362, 640-670. Every route in the repo opens with `export const runtime = "nodejs"; export const dynamic = "force-dynamic";` (`app/api/tavus/tools/capture-beat/route.ts:4-5`). `proxy.ts` (the Next 16 middleware) matches only `/account`, `/guides`, `/login`, `/auth`, `/api/account`, so `/api/sms/inbound` is not intercepted. | whole repo | 29-01 |
| T2 | Vitest has **two projects** (`vitest.config.mts`): `convex` = `environment: "edge-runtime"`, include `convex/**/*.test.ts` only; `node` = `environment: "node"`, include `lib/**/*.test.ts` and `app/**/*.test.ts`. Anything using `node:fs`, `node:zlib`, `node:crypto` (deck guards, venue guard, key parity, PDF text extraction) **must live in `lib/` or `app/`**, never `convex/`. | `vitest.config.mts:5-24` | 29-02, 29-03 |
| T3 | The default sender is alphanumeric `SpectrumWeb` (`lib/sms.ts:5`, `smsConfig` default at `:102`). After decision 1, **every existing test that expects `Reply STOP to end` while only stubbing `MOBILE_MESSAGE_API_USERNAME/PASSWORD` stops sending**. Those tests must also `vi.stubEnv("MOBILE_MESSAGE_SENDER", "0400111222")` (numeric line) or `MOBILE_MESSAGE_OPT_OUT_URL`. List: `app/api/tavus/tools/send-resource/route.test.ts:267-268`, `lib/meetings-attendee.test.ts:~192-199` (the `sendAttendeePdf plan link text` describe, env at its `beforeEach`), `lib/sms.test.ts` template tests. `app/api/meetings/route.test.ts` mocks `@/lib/sms` wholesale (`:14-21`): the mock factory must gain whatever new export the route imports, or the import is `undefined`. | see left | 29-01 |
| T4 | **Once-per-process warning needs resettable module state.** A module-level `let warned = false` persists across tests in one file. Export a tiny reset hook or have the test `vi.resetModules()` + dynamic `import("./sms")`, and spy `console.warn` (not `console.error`). No work at import time (invariant). | CONTEXT decision 1 | 29-01 |
| T5 | Adding `smsOptIn` touches four type surfaces besides the validator: `CreateArgs` (`convex/meetings.ts:100`), `MeetingDoc` (`convex/meetings.ts:~56-95`), `Meeting` in `lib/meetings.ts:~22-75`, and the test `Doc` type in `convex/meetings.test.ts:13-37`. `create` does `ctx.db.insert("meetings", { ...args, ... })` (`convex/meetings.ts:263-269`), so once `smsOptIn` is in the validator it is stored with no extra line. **The `existing: true` early-return (`:225-228`) never writes it**: a repeat booking of the same slot keeps the first row's value. Planner must decide (recommended: on `existing`, patch `smsOptIn` only when the new submission is `true`... or leave fail-closed and document; either way add a test). | `convex/meetings.ts:203-270` | 29-01 |
| T6 | **Cross-plan seam, in-call `sms-plan` needs `meeting.smsOptIn`, but its only meeting read is `draft:contactForResource`** (`convex/draft.ts:131-146`, owned by **29-03**; test `convex/draft.test.ts:163-175` uses `toEqual` on the 7-field shape). Do NOT add the field there from 29-01. Instead in `send-resource/route.ts` read `smsOptIn` through the existing `meetings:get` query (`lib/meetings.ts:109-111` `getMeeting`, or `loadTool("query","meetings:get",{secret:toolSecret(),id:meeting.id})`), and extend the route test's `mockSms` switch with a `meetings:get` branch. `meetings:get` returns the full row including the new field. | `convex/draft.ts:131-146`, `lib/meetings.ts:109` | 29-01 vs 29-03 |
| T7 | The deck PDFs wrap one sentence across **two `(…) Tj` lines** (`(First slice: one form, one calendar, one agent,) Tj` then `(one recap inbox.) Tj`). The deck guard must concatenate consecutive `Tj` strings with a single space before comparing to the catalogue; PDF strings escape `\(`, `\)`, `\\`. Also `consented-voice`'s catalogue `firstSlice` has a **second sentence** ("A real phone call stays with Ove.") while the deck has it as a separate line: decide in the guard whether equality is on the first sentence or the full string, and write the deck to match. `how-we-build.pdf` has **6 pages** (`pdfinfo`), the other five have 1. | `docs/ming/presentations/*.pdf`, `lib/ming-plans.ts:22,46,71-72,97,118` | 29-02 |
| T8 | The deck **live question** (`lib/call-scene.ts:104-112`, `nextPrompt(beats)` over only 4 beats and `DISCOVERY_PROMPTS` wording) and the agenda **next question** (`lib/discovery-checklist.ts:45-71`, 8 `SOURCES`, `DISCOVERY_CHECKLIST` wording) disagree by construction: e.g. goal+constraints stored -> agenda next = q3 "What exists already, and what stalled it?" but deck live = `DISCOVERY_PROMPTS[5]` "Are there any AI or Web3 parts…". The two lists have different wording, so the "no contradiction" test cannot compare strings; it must compare **which checklist item index each points at** or derive one from the other. `MingRoom.tsx:389` calls `buildCallScene` **without `beats`** (fallback scene never sees stored beats), `genui/route.ts:79-84` passes `beats: card`. | `lib/call-scene.ts`, `components/draft/MingRoom.tsx:389` | 29-04 |
| T9 | Wording change breaks existing assertions: `components/draft/CallAgenda.tsx:34` (`questions covered`) asserted at `lib/call-agenda-view.test.ts:37,64,89`; `lib/build-plan-pdf.tsx:67-73` asserted at `lib/build-plan-pdf.test.ts:104,139,152,165`; `CONFIRMED_MARKER = "Confirmed"` (`build-plan-pdf.tsx:60`, also pushed into the BANNED line list at `:117`) asserted at `build-plan-pdf.test.ts:102,118` (line 118 `not.toContain("Confirmed")` must keep passing: the heading "What you confirmed" is lowercase c, but re-check after switching the marker to `Your pick:`). | listed | 29-03, 29-04 |
| T10 | `plan.pdf` bytes are only equal to the emailed PDF if the **same inputs** go in: scene, `draft`, `cardUrl`, `checklist`. The mailer passes `cardUrl` and `checklist: checklistProgress(draft)`; the route omits `cardUrl` today (`app/meeting/[token]/plan.pdf/route.ts:33-39`) and its fallback text layout also omits it (`:43-52`). `buildPlanForToken` already returns `siteUrl`. Rendering is deterministic (`build-plan-pdf.test.ts:41-65` proves equal bytes across clocks), so byte equality is a valid assertion. | `lib/mailers.tsx:147-170` | 29-03 |
| T11 | Existing sweep tests in `convex/meetings.test.ts` that must gain `smsOptIn: true` in their `ctx.db.patch(...)` once the sweep requires it: tests starting at lines **541, 579 (helper `complete()` at :583-597), 654, 683, 739, 782** (their consents are inserted at :559, :604/:611, :672, :706, :757, :805). Add a dedicated "not opted in -> no `plan-sms` scheduled and no attempt consumed" case modelled on the `NOCONSENT` case at `:612-632`. | `convex/meetings.test.ts` | 29-01 |
| T12 | Convex files are bundled for the Convex runtime: no `node:*`, no `@/` alias imports, only `./` relative. `lib/sms.ts` may re-export from `@/convex/lib/sms` (`lib/sms.ts:23`) but never the reverse. The opt-out-line function lives in `lib/sms.ts` (Node side); the sweep only needs the `smsOptIn` boolean. Run `npx esbuild <file> --bundle --platform=browser --outfile=/dev/null` per changed convex file (CONTEXT invariant). `convex/lib/sms.ts:6` comment lists "card, deck, plan, invite" in the budget: fix the comment when deleting card/deck (audit W13). | `convex/lib/sms.ts` | 29-01 |
| T13 | `convex/lib/keys.ts` throws `site_secret_missing` when `SITE_SERVER_SECRET` is empty; `lib/tavus.ts:7-9` returns `""`. A parity test must stub a non-empty secret and import both under distinct names (`import { siteKey as nodeKey } from "@/lib/tavus"; import { siteKey as edgeKey } from "@/convex/lib/keys"`). Both read env at call time (no import-time reads). | `convex/lib/keys.ts:6-12` | 29-02 |
| T14 | `lib/meetings.ts` imports `@/lib/mailers` (react-email + react-pdf). The inbound route must **not** import it for `serverSecret()`: use `toolSecret()` from `@/lib/tavus-tool-body` (same `process.env.SITE_SERVER_SECRET ?? ""`) or read env inline. `loadTool` there logs `err.message`; for the STOP route call `convexCall` directly in try/catch and log a fixed `{ hop: "convex" }` (see `app/api/tavus/webhook/route.ts:15-20`). | `lib/tavus-tool-body.ts:51-62` | 29-01 |
| T15 | The `Request` constructor does not add a visible `content-length` header, so an oversize test must measure the **read body** (`Buffer.byteLength(await request.text())`), with a `content-length` pre-check as an optimisation only. Auth must run before the size check so an unauthenticated oversize request is still an empty 401. | undici Request semantics; `capture-beat/route.test.ts:12-16` builds requests without content-length | 29-01 |

---

## File Classification

### 29-01 SMS opt-out, inbound STOP, per-booking consent

| File | Role | Data flow | Closest analog | Match |
|------|------|-----------|----------------|-------|
| `app/api/sms/inbound/route.ts` (new) | route (webhook) | request-response, write to Convex | `app/api/tavus/webhook/route.ts` + `app/api/tavus/tools/capture-beat/route.ts` | exact |
| `app/api/sms/inbound/route.test.ts` (new) | test | request-response | `app/api/tavus/tools/capture-beat/route.test.ts` + `app/api/tavus/webhook/route.test.ts` | exact |
| `lib/sms.ts` (+ `smsOptOutLine`, invite/plan text params, delete `smsCardLinkText`/`smsDeckText`) | utility | transform | same file, `smsConfig(env = process.env)` at `:99-104` | exact |
| `lib/sms.test.ts` | test | transform | same file `:67-132` | exact |
| `convex/sms.ts` (no signature change; `recordStop` already exists) | mutation | CRUD | same file `:53-76` | exact |
| `convex/sms.test.ts` | test | CRUD | same file `:1-71` | exact (stale `["card"]`, `["deck"]` kinds in tests at `:35,43-46` are fixtures only, may stay) |
| `convex/schema.ts` (`meetings.smsOptIn`) | model | CRUD | optional sibling fields `planSmsSentAt` etc. `:110-112` | exact |
| `convex/meetings.ts` (`create`/`book` args, sweep gate, `claimBuildPlanPdf`? **no: that is decision 7, still 29-01 per ownership list**) | mutation/action | CRUD | same file | exact |
| `convex/meetings.test.ts` | test | CRUD | same file `:432-476`, `:526-682` | exact |
| `lib/meetings.ts` `sendPlanLinkText` | service | event-driven, claim-then-confirm | same function `:233-320` | exact |
| `app/api/meetings/route.ts` + test | route | request-response | same file `:43-114`, `:240-247` | exact |
| `app/api/meetings/notify/route.ts` + test | route | request-response | same file `:39-47` | exact |
| `app/api/tavus/tools/send-resource/route.ts` + test | route | request-response | same file `:164-249` | exact |
| `scripts/tavus-pal.mjs` (enum `:811`, prompt `:261`) | config | batch | same file | exact |
| `lib/content.ts:1158-1160` booking hint | config/copy | transform | same file | exact |

### 29-02 Knowledge base venue, decks, blog, hardening

| File | Role | Data flow | Closest analog | Match |
|------|------|-----------|----------------|-------|
| `lib/ming-venue.test.ts` (new name is planner's) | test (file guard) | file-I/O | `lib/ming-mock-meetings.test.ts:1-66` | exact |
| `lib/ming-decks.test.ts` (new) | test (PDF text guard) | file-I/O | `lib/ming-mock-meetings.test.ts` (disk scan) + `lib/build-plan-pdf.test.ts:20-36` (PDF text helper idiom) | role-match |
| `lib/site-key-parity.test.ts` (new) | test | transform | `convex/meetings.test.ts:5,163` (imports `./lib/keys`), `lib/tavus.ts` | partial |
| `docs/ming/01,03,06,07,08,10` | docs | n/a | `docs/ming/09-tools-slides-and-voice.md:107,132` (correct negated phrasing) | n/a |
| `docs/ming/presentations/*.pdf` | binary | file-I/O | `video-intake.pdf` hand-built layout (see section 5) | none for generator |
| `content/blog/introducing-spectrum-web-co.md:28,176` | content | n/a | `lib/content.ts:187` ("Intro calls run in an embedded video room on this site…") | exact copy source |
| `next.config.ts` `outputFileTracingIncludes` | config | n/a | same file `:10-12` | exact |
| `app/ming/presentations/[slug]/route.ts` + test | route | file-I/O | `app/ming/kb/[slug]/route.ts:6-8` (404 with `KB_HEADERS`) | exact |

### 29-03 Draft correctness, owner recap, PDF parity

| File | Role | Data flow | Closest analog | Match |
|------|------|-----------|----------------|-------|
| `convex/draft.ts` `setPlan` (+ check `chooseShape`) | mutation | CRUD | same file `:80-103` | exact |
| `convex/draft.test.ts` | test | CRUD | same file `:136-161`, `:266-276` | exact |
| `lib/recap.ts` `cardFrom` | utility | transform | same file `:200-213` | exact |
| `emails/MeetingRecap.tsx` card block | component (email) | transform | same file `:228-252` | exact |
| `lib/recap.test.ts` | test | transform/render | same file `:366-403`, `:419-463` | exact |
| `app/meeting/[token]/plan.pdf/route.ts` + test | route | request-response | `lib/mailers.tsx:131-170` (`mailBuildPlanPdf`) for the input set | exact |
| `lib/build-plan-pdf.tsx` / `.test.ts` | utility/test | transform | same files | exact |
| `lib/ming-build-plan-scene.ts` / test | utility | transform | same file `:90-125` (planId binding) | exact |
| `convex/meetings.ts` `claimBuildPlanPdf` | mutation | CRUD | **file is 29-01's; decision 7 edit is one line in `:609`** (flag to orchestrator: it is listed under decision 7 but file ownership puts `convex/meetings.ts` in 29-01) | exact |

### 29-04 Room scene and checklist wording

| File | Role | Data flow | Closest analog | Match |
|------|------|-----------|----------------|-------|
| `components/draft/CallAgenda.tsx` | component | transform | same file `:32-130` | exact |
| `lib/call-agenda.ts`, `lib/discovery-checklist.ts`, `lib/discovery-prompts.ts`, `lib/call-scene.ts` | utility | transform | same files | exact |
| `components/draft/MingRoom.tsx:389` (`beats: card`) | component | transform | `app/api/meetings/genui/route.ts:79-84` | exact |
| `lib/call-agenda-view.test.ts`, `lib/call-agenda.test.ts`, `lib/call-visuals.test.ts`, `lib/discovery-checklist.test.ts`, `lib/discovery-prompts.test.ts` | test | render/transform | same files | exact |
| new "one next question" test | test | transform | `lib/discovery-checklist.test.ts:1-60` + `lib/call-agenda.test.ts:9-19` | role-match |

### 29-05 Docs and env hygiene

Docs/config only. Doc-tests to extend: `lib/ming-mock-meetings.test.ts` (reads `docs/ming/1[3-7]-mock-meeting-*.md`), the new venue guard from 29-02 (scans every `docs/ming/*.md`, so 29-05's rewrites of 09/26/27/28/31/README must stay inside it), `lib/tavus-drift.test.ts` (`readyDocumentCount: 35` fixture at `:40,69` is a fixture, independent of the script comment). No test reads `.env.example`, `MEETINGS-SETUP.md` or `README.md` today.

---

## 1. NEW `app/api/sms/inbound/route.ts` and `route.test.ts`

### Analog set (all tracked)

| Concern | Analog | Lines |
|---------|--------|-------|
| authenticated POST that mutates Convex, empty 401 | `app/api/tavus/tools/capture-beat/route.ts` | 1-27 |
| key in `?key=` **or** header, constant-time compare | `lib/tavus-tool-body.ts` `authorised` / `unauthorised` | 31-45 |
| `sameKey` (constant time, false when expected empty) | `lib/tavus.ts` | 15-20 |
| webhook that returns 200 `{ok:true}` for ignorable payloads and logs only a hop on Convex failure | `app/api/tavus/webhook/route.ts` | 9-35 |
| provider webhook with raw `request.text()` then `JSON.parse` in try/catch | `app/api/auth/sms-hook/route.ts` | 11-24 |
| phone normalisation | `lib/phone.ts` `auMobile` | 1-6 |
| STOP wording | `lib/sms.ts` `isStopMessage`, `STOP_WORDS` | 88-93 |
| mutation args | `convex/sms.ts` `recordStop` | 53-76 (`args: { secret: v.string(), phone: v.string() }`, returns `{ ok: true }`, inserts a stopped row even for unknown numbers) |

`authorised()` in `tavus-tool-body.ts` is hard-wired to the Tavus keys. **Do not reuse it**; write a local `keyOk(request)` against `SMS_INBOUND_SECRET`.

### Exact import lines

```ts
import { convexCall } from "@/lib/convex/server";
import { auMobile } from "@/lib/phone";
import { isStopMessage } from "@/lib/sms";
import { sameKey } from "@/lib/tavus";
import { toolSecret, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
```

(`unauthorised()` is `new Response(null, { status: 401 })` at `tavus-tool-body.ts:43-45`; `toolSecret()` is `process.env.SITE_SERVER_SECRET ?? ""` at `:51-53`. Both keep `lib/mailers` and react-pdf out of the route bundle, trap T14.)

### Route skeleton (copy shape; planner finalises)

```ts
const MAX_BYTES = 8 * 1024;

// Read per request, never at import: the env is unset in tests and unset means
// "every request is 401" (sameKey returns false for an empty expected key).
function keyOk(request: Request) {
  const expected = process.env.SMS_INBOUND_SECRET ?? "";
  if (!expected) return false;
  const header = request.headers.get("x-sms-key") ?? "";
  const query = new URL(request.url).searchParams.get("key") ?? "";
  return sameKey(header, expected) || sameKey(query, expected);
}

const ack = () => Response.json({ ok: true });

export async function POST(request: Request) {
  if (!keyOk(request)) return unauthorised();
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return new Response(null, { status: 413 });
  const raw = await request.text().catch(() => "");
  if (Buffer.byteLength(raw) > MAX_BYTES) return new Response(null, { status: 413 });
  let event: { type?: unknown; sender?: unknown; to?: unknown; message?: unknown };
  try { event = JSON.parse(raw); } catch { return ack(); }
  ...                                   // type gate, isStopMessage for "inbound", auMobile(sender) ?? auMobile(to)
  try {
    await convexCall("mutation", "sms:recordStop", { secret: toolSecret(), phone });
  } catch {
    console.error("sms inbound failed", { hop: "convex" });   // fixed reason, never the number/text
  }
  return ack();
}
```

Idioms to keep: key compared with `sameKey` (never `===`); `Response.json({ ok: true })` like `webhook/route.ts:12,34`; log objects are `{ hop }` or `{ reason }` only (precedent `webhook/route.ts:18,30`, `meetings/route.ts:54`). `auMobile(String(...))` must guard non-string `sender`/`to` (typeof check) because the body is untrusted.

### Test skeleton (copy of `capture-beat/route.test.ts:1-33`, adapted)

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const call = vi.mocked(convexCall);

function request(body: unknown, opts: { key?: string; header?: string; raw?: string } = {}) {
  const url = new URL("https://www.spectrumweb.co/api/sms/inbound");
  if (opts.key !== undefined) url.searchParams.set("key", opts.key);
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...(opts.header === undefined ? {} : { "x-sms-key": opts.header }) },
    body: opts.raw ?? JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  vi.stubEnv("SMS_INBOUND_SECRET", "inbound-test-secret");
  call.mockReset();
  call.mockResolvedValue({ ok: true });
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

it("rejects a missing, wrong or unset key with an empty 401 and never touches Convex", async () => {
  for (const req of [request({}), request({}, { key: "nope" }), request({}, { header: "nope" })]) {
    const res = await POST(req);
    expect(res.status).toBe(401);
    expect(await res.text()).toBe("");
  }
  vi.stubEnv("SMS_INBOUND_SECRET", "");
  expect((await POST(request({}, { key: "" }))).status).toBe(401);
  expect(call).not.toHaveBeenCalled();
});
```

Cases to cover (CONTEXT specifics): wrong key; unset secret; header key accepted; `type:"unsubscribe"` records (`expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" })`); `type:"inbound"` + `message:"STOP"` records; `type:"inbound"` + "please stop now" ignored (`isStopMessage` is prefix/equality only, `lib/sms.test.ts:81`); bad JSON -> 200 `{ok:true}` and no call; oversize body (`"a".repeat(8193)` or `JSON.stringify({message:"x".repeat(9000)})`) -> 413 only after a valid key; Convex rejects -> still 200 `{ok:true}`; `sender` not an AU mobile falls back to `to`; neither normalises -> ignored; logs contain no number or message text:

```ts
const logs = [vi.spyOn(console, "error"), vi.spyOn(console, "log"), vi.spyOn(console, "warn")].map((s) => s.mockImplementation(() => {}));
...
const out = JSON.stringify(logs.flatMap((s) => s.mock.calls));
expect(out).not.toMatch(/61412345678|0412345678|0412 345 678|STOP/);
```

(`vi.spyOn(console, "error").mockImplementation(() => {})` precedent: `app/api/auth/sms-hook/route.test.ts:25-30`.) Local-format fixtures: provider examples use `0412345678`; `auMobile` accepts it (`lib/sms.test.ts:9`).

Also decide whether `app/api/tavus/tools/auth.test.ts` should be touched: **no**, it enumerates only the twelve tavus tool routes (`:12-43`). The new route is not a tool.

---

## 2. Convex test conventions

### Header every convex test shares (`convex/sms.test.ts:1-25`, `convex/meetings.test.ts:1-10`, `convex/draft.test.ts:1-10`)

```ts
/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { makeFunctionReference } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import schema from "./schema";

const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./sms.ts", "./lib/*.ts"]),       // meetings.test.ts: ["./meetings.ts", "./lib/*.ts", "./crons.ts", "./voice.ts", "./room.ts"]
};

const SECRET = "sms-test-secret";
const recordStop = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:recordStop");

beforeEach(() => { process.env.SITE_SERVER_SECRET = SECRET; });   // guard() reads env at call time
afterEach(() => { vi.useRealTimers(); });
```

Conventions: refs are built with `makeFunctionReference<"mutation"|"query"|"action", Record<string, unknown>, Result>("file:export")` (never from `_generated`); a fresh `convexTest(schema, modules)` per `it`; `await t.mutation(ref, { secret: SECRET, ... })`; unauthorised paths assert `.rejects.toThrow(/unauthorized/)` (`meetings.test.ts:137-141`); fake timers (`vi.useFakeTimers()` + `vi.setSystemTime(...)`) in `meetings.test.ts` `beforeEach` (`:100-110`); direct DB seeding via `t.run(async (ctx) => { const id = ctx.db.normalizeId("meetings", res.id); ... ctx.db.patch(id, {...}) })` (`:529-533`, `:545-560`).

### Exercising the new optional `meetings.smsOptIn` through `meetings:book` / `create`

`input()` at `convex/meetings.test.ts:73-84` is the booking fixture; `at()`/`now()` at `:86-87`. `book` is `makeFunctionReference<"action", ...>("meetings:book")` (`:44`); `get` is the secret-guarded query (`:55`). Add `smsOptIn?: boolean` to the `Doc` type (`:13-37`). Skeleton:

```ts
it("stores this booking's SMS opt-in on the meeting and leaves older rows opted out", async () => {
  const t = convexTest(schema, modules);
  const optedIn = await t.action(book, input({ smsOptIn: true }));
  const plain = await t.action(book, input({ email: "grace@example.com", startsAt: Date.now() + 2 * WEEK, endsAt: Date.now() + 2 * WEEK + 1_800_000 }));
  expect(await t.query(get, { secret: SECRET, id: optedIn.id })).toMatchObject({ smsOptIn: true });
  expect((await t.query(get, { secret: SECRET, id: plain.id })).smsOptIn).toBeUndefined();
});
```

Notes: the repo's `convex/meetings.ts` `book` forwards `...rest` to `create` (`:433-436`), so the `book` args validator **and** the `create` args validator both need `smsOptIn: v.optional(v.boolean())` (trap T5). `draft.test.ts` `seed()` (`:49-70`) inserts a `meetings` row directly without it: proves the optional field is schema-safe for existing rows, so no migration. The `existing` re-booking idiom to extend is `meetings.test.ts:214-224`.

Sweep gate test (T11) model: copy `:579-650` and add `await complete({ ...A, smsOptIn: false })` / `complete({ ...A })` (no field) to the "must not schedule" list (`:613-625`), and `smsOptIn: true` to the default patch inside `complete()` (`:588-596`).

`claimBuildPlanPdf` decision-7 test model: `meetings.test.ts:459-474` (the `sent_unconfirmed` release) then assert `await t.mutation(claimBuildPlanPdf, claim)` -> `{ claimed: false, duplicate: true }` while `buildPlanPdfError === "sent_unconfirmed"` and `buildPlanPdfSentAt` unset. Trap: that test's first claim stamps `buildPlanPdfClaimedAt`, `releaseBuildPlanPdf` with `error` clears it, so after release the lease branch does not mask the new check.

### `setPlan` plan-switch test model (`convex/draft.test.ts`)

Helper `seed()` (`:49-70`) + `publicCard` query by token (`:23`). Pattern: `chooseShape(planId:"video-intake", choice:"a")` -> `confirmCard(text)` -> `captureBeat(goal)` -> `setPlan("rag-assistant")` -> `publicCard` must have **no** `shapeChoice`/`confirmed` and still have `goal`; same-plan `setPlan("video-intake")` keeps them. `publicCard`/`readCard` return only truthy `PUBLIC_KEYS` (`convex/draft.ts:62-78`), so a cleared key is simply absent; to clear on the row use `mergeDraft` then delete keys (a `{ ...current, ...patch }` spread cannot unset: write `const { shapeChoice, confirmed, ...rest } = meeting.draft ?? {}` for the change branch). `chooseShape` (`:92-103`) writes `{planId, shapeChoice}` in one patch so it is consistent for the *new* plan, but it leaves a stale `confirmed` from another plan if the planId changes there too: apply the same clear-on-change rule.

---

## 3. Vitest guard tests that scan disk (venue, decks, key parity)

### Disk-reading precedent: `lib/ming-mock-meetings.test.ts`

```ts
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BANNED } from "@/convex/lib/draft";
import { BUILD_PLANS } from "./ming-plans";

const DIR = path.join(process.cwd(), "docs", "ming");                       // :8
const FILES = readdirSync(DIR).filter((name) => /^1[3-7]-mock-meeting-.*\.md$/.test(name)).sort();   // :9-11
...
describe.each(MOCKS)("$file", (mock) => { ... });                            // :74
```

Idioms: `process.cwd()` joins (vitest runs from repo root), top-level `readdirSync` filter + `.sort()`, **count assertion** (`expect(FILES).toHaveLength(5)`, `:70`) so a deleted file cannot silently shrink coverage, `describe.each` per file so failures name the file, `BUILD_PLANS` used as the catalogue source of truth, message strings built as `${file}: ...` for readable failures (`:39`). Other disk-reading tests: `lib/ming-kb.test.ts` (tmpdir fixtures, `mkdtemp`, `afterAll` cleanup, `:1-23`) and `app/ming/kb/route.test.ts` (`vi.hoisted` + `vi.mock("@/lib/ming-kb", importOriginal)` to point the route at a fixture dir, `:1-29`). `app/api/tavus/tools/voice-followup/route.test.ts:191-232` is the precedent for **statically parsing `scripts/tavus-pal.mjs`** with `typescript` (`ts.createSourceFile` + `runInNewContext`) without executing the script: reuse it if 29-01 wants a test that `swc_send_resource.kind` enum lost `sms-card`/`sms-deck` (the file `lib/tavus-drift.test.ts` does **not** read the script; it only uses fixtures, `:5-71`). Never `import` the `.mjs` (it runs a sync entry point at module load).

### Venue-phrase guard (every `docs/ming/*.md`) - model

```ts
const DIR = path.join(process.cwd(), "docs", "ming");
const DOCS = readdirSync(DIR).filter((n) => n.endsWith(".md")).sort();
expect(DOCS.length).toBeGreaterThanOrEqual(33);          // 33 today per CONTEXT; lock the floor

// negation-aware: "Google Meet" is allowed only after "not " / "never on " / "no "
const FORBIDDEN: [string, RegExp][] = [
  ["Google Meet as venue", /(?<!\bnot )(?<!\bnever on )(?<!\bno )Google Meet/i],
  ["Meet link", /Meet link/i], ["Meet REST", /Meet REST/i], ["Meet space", /Meet space/i],
  ["calendar provisioning", /calendar provisioning/i],
  ["Google Calendar creates/event/invite", /Google Calendar (creates|event|invite)/i],
  ["on/this/the Meet", /\b(on|this|the) Meet\b/],
];
```

Traps verified by grep on 2026-10-12: (a) `docs/ming/09:107` is "not Google Meet, Calendar, Zoom or Teams" and `:132` is "never on Google Meet" plus "(Meet, Zoom, Teams)" in a `meeting_url` sentence: those must pass; JS lookbehind handles the three negations but the second case in `:132` ("`meeting_url` (Meet, Zoom, Teams)") contains bare "Meet," which none of the listed phrases match, good; (b) lookbehind must not trip on a line-start `Google Meet` after a line break: scan **per line** and report `${file}:${lineNo}` (hits to fix: `01:26,27,30`, `03:13,14,18`, `06:13,45`, `07:33`, `08:65,67,69` (the whole section "They ask for slides on Google Meet"), `10:19`); (c) strip nothing else: `13-mock-meeting-video-intake.md` and the `07` sample plan legitimately mention the **customer's** calendar ("one calendar" is allowed, "Google Calendar creates…" is not), so keep the regex list exactly the six patterns in CONTEXT decision 11; (d) the guard should also read `content/blog/introducing-spectrum-web-co.md` (lines 28 and 176 carry "Google Meet"; line 28 is frontmatter FAQ emitted as structured data), and `docs/ming/07:35`/`10:19` still say "one form, one calendar, one agent" while the catalogue says "one room": a cheap extra assertion is "no `First slice: one form, one calendar` string anywhere in docs/ming".

### Deck-text guard (`docs/ming/presentations/*.pdf`) - model

The decks are uncompressed, single `Tj` content streams. Extract with a regex over `latin1` text (no zlib needed, contrast with the compressed react-pdf output):

```ts
const PDFS = readdirSync(path.join(DIR, "presentations")).filter((n) => n.endsWith(".pdf")).sort();
function deckText(file: string) {
  const raw = readFileSync(path.join(DIR, "presentations", file)).toString("latin1");
  return [...raw.matchAll(/\(((?:[^()\\]|\\.)*)\)\s*Tj/g)]
    .map((m) => m[1].replace(/\\([()\\])/g, "$1"))
    .join(" ").replace(/\s+/g, " ").trim();
}
```

Assertions (CONTEXT decision 11): for each plan id in `BUILD_PLANS`, `deckText(`${id}.pdf`)` contains `First slice: ${plan.firstSlice.replace(/^The first slice is /, "")}`; every name in `["Next.js","Vercel","Convex","Supabase","Tavus","Resend","Vercel AI Gateway"]` found in the deck must also appear in `` `${plan.spoken} ${plan.shapes.map(s=>s.spoken).join(" ")}` `` (catalogue entry; longest-first matching like `STACK` in `lib/call-scene.ts:10` so "Vercel AI Gateway" is not double-counted as "Vercel"); the venue regexes pass; also assert `PDFS` equals `[...Object.keys(BUILD_PLANS), "how-we-build"].map(id => `${id}.pdf`).sort()` (route allow-list is built the same way, `app/ming/presentations/[slug]/route.ts:19-20`) and each file starts with `%PDF-` and ends with `%%EOF`. For validity after patching, add a structural check that is cheaper than `pdfinfo`: every `/Length N` equals the byte length of its stream body and every xref entry offset points at `N 0 obj` (precedent for raw-byte PDF inspection: `lib/build-plan-pdf.test.ts:22-36`; text-stream regex idiom there uses `/FlateDecode` + `inflateSync`, which is **not** needed for these decks). `how-we-build.pdf` has 6 pages and different layout: scan it for venue phrases only, do not apply the first-slice rule (CONTEXT).

Reference of what a deck stream looks like (patching target; `video-intake.pdf` is 953 bytes, `/Length 409`, xref offsets 9/79/525/651/708, `startxref 757`):

```
2 0 obj
<< /Length 409 >>
stream
BT
/F1 20 Tf
72 700 Td
(Video intake) Tj
/F1 12 Tf
0 -26 Td
(First slice: one form, one calendar, one agent,) Tj    <- target: "…one room…"
0 -26 Td
(one recap inbox.) Tj
...
```

Wrap at roughly 55-60 characters per line at 12pt Helvetica in 468pt of usable width (existing lines are at most 55 characters); the catalogue `firstSlice` strings are 60-130 characters, so the generator/patch must split into several `Tj` lines (the extractor above rejoins them). Page height budget: ~12 lines at 26pt from y=700.

### Key-parity test (`lib/tavus.ts` node HMAC vs `convex/lib/keys.ts` Web Crypto HMAC) - model

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { siteKey as edgeKey } from "@/convex/lib/keys";
import { siteKey as nodeKey } from "@/lib/tavus";

afterEach(() => vi.unstubAllEnvs());

it("derives the same key for each purpose in node and in Web Crypto", async () => {
  vi.stubEnv("SITE_SERVER_SECRET", "parity-test-secret");
  for (const purpose of ["tavus", "notify"] as const) expect(await edgeKey(purpose)).toBe(nodeKey(purpose));
});
```

`vi.stubEnv`/`unstubAllEnvs` precedent: `capture-beat/route.test.ts:18-25`. This is the node project (put it in `lib/`), where `crypto.subtle` is a Node 20+ global; note `nodeKey` is sync, `edgeKey` async. Both purposes live in the shared `KeyPurpose = "tavus" | "notify"` type (`lib/tavus.ts:3`, `convex/lib/keys.ts:1`). `convex/meetings.test.ts:163` already asserts the Convex-side value inside a callback URL (`await siteKey("tavus")`), so no new fixtures are needed.

### Presentation route test (`app/ming/presentations/[slug]/route.test.ts`) - extend, don't replace

Existing file (24 lines) calls the handler directly: `GET(new Request(url), { params: Promise.resolve({ slug }) })` (`:5-7`), asserts 404 for `["../package.json","..%2F..%2Fpackage.json","nope"]` and 200 + `application/pdf` + `^%PDF-` for every plan, `video-intake.pdf` and `how-we-build`. Add, per `app/ming/kb/route.test.ts:46-52`: 

```ts
expect(res.headers.get("x-robots-tag")).toBe("noindex");
expect(res.headers.get("cache-control")).toBe("public, max-age=300, s-maxage=300");
```

on the 404 branch. Implementation analog: `app/ming/kb/[slug]/route.ts:7` (`headers: { "Content-Type": "text/plain; charset=utf-8", ...KB_HEADERS }`); `notFound()` in `app/ming/presentations/[slug]/route.ts:11-13` has only the content type. `KB_HEADERS` is already imported there (`:3`). Trap: `readFile(file)` for a missing PDF also goes through `notFound()` (`:27-29`), so one edit covers both 404 paths.

### `next.config.ts` hardening

```ts
outputFileTracingIncludes: {
  "/**": ["./assets/fonts/**"],
  "/ming/**": ["./docs/ming/**"],
},
```

`next.config.ts:10-12`. No test covers it (config is not unit tested in this repo); the route sources are `lib/ming-kb.ts:6` (`DEFAULT_KB_DIR = path.join(process.cwd(), "docs", "ming")`) and `app/ming/presentations/[slug]/route.ts:9` (`…/presentations`), both read at module load (path string only, no I/O at import). Next 16 keys are route globs (docs: outputFileTracingIncludes in the Next config reference); do not run `npm run build` while siblings run (CONTEXT).

---

## 4. Component and email tests

### Components: `lib/*.test.ts` with `renderToStaticMarkup` (no jsdom, no @testing-library)

`lib/call-agenda-view.test.ts:1-30`:

```ts
import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { colors } from "../emails/theme";
import { DISCOVERY_CHECKLIST } from "./discovery-checklist";
import { buildCallAgenda, type CallAgendaData } from "./call-agenda";
import { CallAgenda } from "../components/draft/CallAgenda";

const el = React.createElement;
const NOW = 1_700_000_000_000;
const MIN = 60_000;
const PARTIAL = { goal: "One recap lands in the inbox", constraints: "Only the studio crew may use it" };

function agendaFor(draft: typeof PARTIAL, endsAt?: number | null): CallAgendaData {
  const agenda = buildCallAgenda({ draft, endsAt: endsAt ?? null, now: NOW });
  expect(agenda).not.toBeNull();
  if (!agenda) throw new Error("expected an agenda");
  return agenda;
}
function liveRegion(markup: string): string {
  const match = markup.match(/<p\b[^>]*aria-live="polite"[^>]*>([\s\S]*?)<\/p>/);
  expect(match).not.toBeNull();
  return match?.[1] ?? "";
}
```

Idioms: no JSX in `.ts` tests, use `React.createElement` aliased `el`; relative imports (`../components/draft/...`) are used in this family, `@/` also works (vitest `tsconfigPaths: true`); assert on markup substrings, `role="progressbar"`, `aria-valuenow`, the single `aria-live="polite"` count (`markup.match(/aria-live="polite"/g)).toHaveLength(1)`, `:83`), and that the **live region carries count and phase only**, never minutes (`:82-92`). New-copy assertions: replace `"3 of 8 questions covered"` with `"3 of 8 topics noted"` at `:37,64,89`; keep `expect(done).not.toContain("Next:")` at `:65` unless decision 10 removes the "Next:" line altogether (then also delete `:40-44` which asserts the next question renders, and update `lib/call-agenda.test.ts:18`). The compact variant (`CallAgenda.tsx:46-60`) prints `{agenda.answered} of {agenda.total}` with the phase; `"{short}"` has no noun, so decision 9 changes only the full variant's `count` const at `:34` (also used as the progressbar `aria-label`, `:66`).

Deck/whiteboard components: `lib/call-visuals.test.ts` (`BrandFrame`, `deckSignature`, `GenDeck`, `SlideBody`, `ResourceBoard`; scene fixtures via `buildCallScene({ planId, beats, shapeChoice })`, `:37-55`) and `lib/call-whiteboard.test.ts`. `deckSignature` moves when beats change (`:38-50`): any change that makes `buildCallScene` receive more beats (decision 8, `MingRoom.tsx:389`) is covered by that test shape. `LiveCompanionDraft.tsx:40` (`{ key: "confirmed", label: "You confirmed" }`) and `:301` (`PlanArchitecture … chosenShape`) are the labels the recap must mirror; no render test exists for `LiveCompanionDraft` today (rendering it needs the Convex provider: do not add one).

### "One next question" test model (new, 29-04)

`lib/discovery-checklist.test.ts:37-60` style: iterate stored-beat combinations and compare **indices**, not text.

```ts
const BEATS = ["goal", "constraints", "candidateArchitecture", "firstSlice", "observedOnScreen", "preferredTimes", "preferredContact"] as const;
for (let mask = 0; mask < 1 << BEATS.length; mask++) {
  const draft = Object.fromEntries(BEATS.filter((_, i) => mask & (1 << i)).map((b) => [b, `note ${b}`]));
  const agenda = buildCallAgenda({ draft, now: NOW });
  const scene = buildCallScene({ planId: "video-intake", beats: draft });
  const live = scene.slides.find((s) => s.kind === "questions");
  // assert live question and agenda.next point at the same checklist item (mapping table owned by the implementation)
}
```

(128 combinations; cheap. The implementation choice in decision 10 decides what "same item" means; the least risky option is deriving the deck's `live` from `checklistProgress(beats).next` and mapping each `DISCOVERY_CHECKLIST[i]` to a `DISCOVERY_PROMPTS` entry in `lib/discovery-prompts.ts`, which has its own test at `lib/discovery-prompts.test.ts:11-24` that must be updated in the same plan.)

### Emails: `render` from `@react-email/components` + `createElement`

`lib/recap.test.ts:1-10` imports `render`, `createElement`, the default export and `subject` of `emails/MeetingRecap`; helper `html = (recap) => render(createElement(MeetingRecap, recapEmail({ ...meeting, recap })))` (`:369`). Patterns:

```ts
const out = await render(createElement(MeetingRecap, recapEmail({ ...meeting, draft: { askNext: "Sam", splitA: "…", splitB: "…" } })));   // :380-394
expect(out).toContain("Ask next");
// presence/absence pair (:438-455): render with data -> toContain; render bare meeting -> not.toContain
```

`recapEmail(meeting)` returns `MeetingRecapProps` (props test without rendering, `:426-436` `toMatchObject({ card: {...} })`). For decision 8 add to `cardFrom` (`lib/recap.ts:200-213`) `confirmed: meeting.draft?.confirmed` and a `shapeChoice`-derived label via `shapeSpoken(planId, choice)?.label` (`lib/ming-plans.ts:154-159`, returns `{id,label,spoken}`, `null` for an invalid choice or unknown plan). The `card` object feeds `Object.values(card).some(Boolean)` so a lone new field already opens the block; the email's visibility guard is a hand-written OR chain at `emails/MeetingRecap.tsx:228` that **must be extended too** (trap: adding a field to `card` and the `rows` list but not to that `&&` chain hides a card that has only the new fields). Rows use `Details rows={[…]}` with `{ label, value }` (`:232-250`); props type at `:46-57` gains `confirmed?: string; shapeLabel?: string`. Keep wording from decision 8: `"You confirmed"` and `"Chosen shape"` with the catalogue title (e.g. "Room intake"). Bind the shape to the plan: only label when `draft.planId` is a valid plan; the email has no other plan context.

Other email test precedents: `lib/meeting-invite-email.test.ts:1-40` (render + `toContain`/`toMatch(/\/meeting\/[a-f0-9]{32}/)`), `lib/meeting-confirmed-email.test.ts`, `lib/resource-email.test.ts`. Mail-send isolation test (stub `fetch`, decode the Resend body): `lib/mail-build-plan-pdf.test.ts:1-60`:

```ts
vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => { const request = new Request(url, init); bodies.push(await request.text()); return Response.json({ id: "x" }); }));
...
const attachments = body.attachments as { filename: string; content: string }[];
const pdf = Buffer.from(attachments[0].content, "base64");        // lib/email.ts:42 encodes latin1 -> base64, exact round trip
```

---

## 5. PDF test conventions (`lib/build-plan-pdf.test.ts`) and the `plan.pdf` route test

### Text extraction of the real renderer (`:20-29`) and page count (`:34-36`)

```ts
function pdfText(bytes: Buffer) {
  const raw = bytes.toString("latin1");
  return [...raw.matchAll(/<<(?:[^>]|>(?!>))*\/Filter\s*\/FlateDecode(?:[^>]|>(?!>))*>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g)]
    .flatMap((match) => {
      const stream = inflateSync(Buffer.from(match[1], "latin1")).toString("latin1");
      return [...stream.matchAll(/<([a-f0-9]+)>/gi)].map((text) => Buffer.from(text[1], "hex").toString("latin1"));
    }).join("");
}
function pageCount(bytes: Buffer): number { return bytes.toString("latin1").match(/\/Type\s*\/Page[^s]/g)?.length ?? 0; }
```

Note the extraction concatenates glyph runs **without separators**, so assert on substrings that sit inside one text run, or on short unique phrases (the existing `"We covered 6 of 8 discovery questions on the call."` passes because it is one `<Text>`). Wrapped paragraphs split across runs; `inflateSync`, `latin1` and hex-string reads are `@react-pdf/renderer` specifics.

### Two-page guard (`:170-283`)

`describe("scene PDF page budget")`: a `planDrafts` table of 5 realistic BANNED-clean drafts (alternating `shapeChoice` a/b so the marker renders on both sides, each with a stored `confirmed`), `it.each(planDrafts)("fits the two-page maximum for %s", async (planId, draft) => { const scene = buildPlanScene(planId, draft); if (!scene) throw …; const pdf = await renderSceneBuildPlanPdf({ name: "Ada Lovelace", scene, draft, cardUrl }); if (!pdf.ok) throw …; expect(pageCount(pdf.bytes)).toBeLessThanOrEqual(2); })`, plus the long-text stress draft (`:256-275`) and the empty draft (`:277-283`). The decision 9 sentences are longer ("Your draft card has notes on 6 of 8 discovery topics. Still to cover with Ove: …") than today's; the stress and 5-plan cases will catch a third page; keep them green. The decision 8 change `Confirmed:` -> `Your pick:` is also longer; same guard.

### Wording unit tests (`:136-168`): `sceneChecklistLine({answered,total,next,done})` returns exact strings. Replace the three expected strings with the CONTEXT decision 9 copy verbatim:

- done: `Your draft card has notes on all 8 discovery topics.`
- none: `Your draft card has no discovery notes yet. To start with: <question>`
- partial: `Your draft card has notes on N of 8 discovery topics. Still to cover with Ove: <question>`

and `build-plan-pdf.test.ts:104` (`We covered 6 of 8 …`). `BUILD_PLAN_PDF_DRAFT_LINE` is imported and asserted in each render test (`:57,108,120`).

### Determinism and blocked content (`:40-73`): `vi.useFakeTimers({ toFake: ["Date"] })`, two `renderBuildPlanPdf` calls with different clocks produce `toEqual` Buffers; blocked content returns `{ ok: false, reason: "blocked" }` with no bytes (`:67-73`, `:123-133`). The renderer BANNED-guards every collected line (`buildScenePdfLines`, `build-plan-pdf.tsx:102-124`): the new marker string and checklist sentences must be added to that line list if they are new strings (marker is pushed at `:117` via `CONFIRMED_MARKER`).

### `plan.pdf` route test (`app/meeting/[token]/plan.pdf/route.test.ts`) and parity

Existing: `vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }))`, call `GET(new Request(…), { params: Promise.resolve({ token }) })` (`:3-17`), fixture `card = { name, planId, draft: {…}, siteUrl: "https://example.test" }` (`:19-24`), asserts headers `content-type` contains `application/pdf`, `content-disposition` `inline; filename="video-intake-build-plan.pdf"`, `x-robots-tag: noindex`, `cache-control: no-store`, `%PDF-` magic, and `call` toHaveBeenCalledWith `("query","meetings:buildPlanForToken",{token})` (`:27-38`), 404s for malformed token (no Convex call), unknown token, no plan, and blocked content with non-PDF content type.

Parity test (decision 8): combine two existing idioms, in one `app/meeting/[token]/plan.pdf/route.test.ts` case (needs the mailer, so mock only fetch, not `@/lib/mailers`):

```ts
vi.stubEnv("RESEND_API_KEY", "isolated-test-key");                       // lib/mail-build-plan-pdf.test.ts:21-23
vi.stubGlobal("fetch", vi.fn(async (url, init) => { sent = JSON.parse(await new Request(url, init).text()); return Response.json({ id: "e" }); }));
const mailed = await mailBuildPlanPdf({ name: card.name, email: "ada@example.test", planId: "video-intake",
  deckUrl: "https://example.test/ming/presentations/video-intake.pdf", draft: card.draft,
  cardUrl: `https://example.test/meeting/${TOKEN}`, idempotencyKey: "k" });
const emailed = Buffer.from(sent.attachments[0].content, "base64");
const served = Buffer.from(await (await get(TOKEN)).arrayBuffer());
expect(served.equals(emailed)).toBe(true);
```

`cardUrl` must be built the same way both sides: `${origin}${cardPath(token)}` with `origin = (siteUrl || site.url).replace(/\/$/, "")` and `/^[a-f0-9]{32}$/` token check (`lib/meetings.ts:164-166`, `app/api/meetings/notify/route.ts:52-54`, `send-resource/route.ts:50-53` `cardUrlFor`), `cardPath` from `@/convex/lib/draft` (`convex/lib/draft.ts:109`, returns `/meeting/${token}`). The route passes `token` it already validated (`route.ts:18-19`); the fallback `renderBuildPlanPdf` branch needs `cardUrl` too (mailer passes it at `lib/mailers.tsx:165`). The route test's existing `vi.mock("@/lib/convex/server")` stays valid because `mailBuildPlanPdf` does not call Convex. Because `mailBuildPlanPdf` also renders the MeetingResource email with `render(...)`, the test needs `EMAIL_FROM`/`CONTACT_TO_EMAIL` stubs exactly as in `mail-build-plan-pdf.test.ts:21-24`.

---

## 6. Per-file pattern assignments (excerpts, plan by plan)

### 29-01

**`lib/sms.ts` opt-out line.** Copy the env-injection signature of `smsConfig` (`lib/sms.ts:99-104`):

```ts
export function smsConfig(env: Record<string, string | undefined> = process.env): SmsConfig | null {
  const username = env.MOBILE_MESSAGE_API_USERNAME?.trim();
  const password = env.MOBILE_MESSAGE_API_PASSWORD?.trim();
  const sender = env.MOBILE_MESSAGE_SENDER?.trim() || DEFAULT_SENDER;
  return username && password ? { username, password, sender } : null;
}
```

New pure function with the same `env = process.env` default, trimmed values, returns `string | null`; unit tests call it with literal env objects (`lib/sms.test.ts:32-37` style, no `vi.stubEnv` needed). Numeric test `^\+?\d{8,15}$` on `MOBILE_MESSAGE_SENDER`; link mode must parse with `new URL(value)` in a try/catch, require `protocol === "https:"`, and emit `Opt out: ${host}${pathname}` (strip scheme, no trailing slash; e.g. `https://mb.st/AbC123` -> `Opt out: mb.st/AbC123`). Text functions today: `smsInviteText(meetingUrl)` / `smsPlanPdfText(pdfUrl)` (`lib/sms.ts:69-79`); change to `(url, optOut)`; keep the budget checks at call sites (`smsFitsBudget(text, 1)`, `lib/meetings.ts:261`, `app/api/meetings/route.ts:81`). Length math: `https://www.spectrumweb.co/meeting/<32hex>` is 66 chars; invite = 38 + 66 + 1 + opt-out; a 40-char link line still fits 160. Tests to rewrite at `lib/sms.test.ts:67-132` (they pin the exact old strings and the deleted `smsCardLinkText`/`smsDeckText` import at `:3`). Sign-in `smsText` is untouched (`lib/sms.ts:16-18`, tested `:21-29`).

**Call sites' fail-closed gate.** In all three senders put the opt-out lookup **before the claim** (claim = at-most-once; a claim then a "no opt-out" return would burn the key). Existing order in `sendSmsInvite` (`app/api/meetings/route.ts:64-114`): checkbox -> cardUrl -> AU mobile -> consent -> quiet hours -> `smsInviteText` + `smsFitsBudget` -> `smsConfig` -> claim -> send -> confirm/release. Insert the opt-out resolution next to `smsConfig` (before the claim). Same position in `sendPlanLinkText` (`lib/meetings.ts:262-265`) and `sendSmsKind` (`send-resource/route.ts:207-212`).

**Consent logging pattern to copy for the single warning:** `console.error("sms invite consent failed", { reason: … })` at `app/api/meetings/route.ts:54`; for a warn, `console.warn("sms opt-out channel missing", { env: "MOBILE_MESSAGE_SENDER or MOBILE_MESSAGE_OPT_OUT_URL" })`, never a phone number.

**Per-booking opt-in gate (`sendPlanLinkText`).** Add next to the existing early returns (`lib/meetings.ts:241-244`): `if (m.smsOptIn !== true) return;` (use the fresh `m`, not the stale `meeting`, as the surrounding code does). Notify route `plan-sms` kind (`notify/route.ts:39-47`) already calls `sendPlanLinkText` so it inherits the gate; its test only needs a case asserting the text function is still called (the gate lives inside the mocked function: `notify/route.test.ts:3-8` mocks `@/lib/meetings`), so the gate is tested in `lib/meetings-attendee.test.ts` with `smsMeeting({ smsOptIn: true })` as the new default and a "not opted in" negative modelled on `skips the text without plan consent` (`:200-206`). Sweep leg gate goes beside `if (!consent || consent.stopped || !consent.kinds.includes("plan")) continue;` (`convex/meetings.ts:762`) as `if (m.smsOptIn !== true) continue;` before any DB read.

**In-call `sms-plan`.** `SMS_KINDS` map (`send-resource/route.ts:26-30`) loses `sms-card`/`sms-deck`; the ternary chain at `:195-202` collapses to `kind === "sms-plan" && cardUrl ? smsPlanPdfText(...) : ""`; `withinBudget` at `:203-205` is always `smsFitsBudget(text, 1)`; the "card and deck keep the two-segment budget" comment goes. Tests: `send-resource/route.test.ts:246-420` use `sms-card`/`sms-deck` for the generic gates (phone, consent, stopped, quiet, idempotency header `swc-sms-sms-card-conv1` at `:328`, failure at `:346-350`); migrate them to `sms-plan` and add an unknown-kind case (`sms-card` now answers `{ ok:false, reason:"kind", say: SAY.sendUnknown }`, the branch at `route.ts:83`). Budget tests that put `["sms:card","sms:deck"]` into `resourcesSent` (`:401`, `:520-521`, and `lib/meetings-attendee.test.ts:218,225,266`) still work as budget fillers (entries only need the `sms:` prefix), but rename the strings to avoid implying live kinds. The consent fixture `kinds: ["card","deck"]` (`:247`) becomes `["invite","plan"]`.

**Prompt and enum (`scripts/tavus-pal.mjs`).** Enum at `:811` -> `["plan-deck","overview","card","plan-pdf","sms-plan"]`; prompt sentence at `:261` -> "Pass kind overview, card or sms-plan only when they asked for that one." Tool `description` at `:807` still says "a text of the card, overview, or plan link" -> "a text of the plan link". Verify with `node scripts/tavus-pal.mjs --dry-run` and `--dry-run --outbound` (tokens must be <= 5,000, currently 4,994 and 4,984). No automated test reads this enum today (`lib/tavus-drift.test.ts` compares tool **names** only), so either add the AST-based assertion modelled on `voice-followup/route.test.ts:191-232` (enum must not contain `sms-card`/`sms-deck`) or rely on the dry-run.

**Booking route.** Pass this booking's checkbox into `meetings:book`: add `...(smsOptIn ? { smsOptIn: true } : {})` to the args object at `app/api/meetings/route.ts:166-180`. Test: `app/api/meetings/route.test.ts` has `installCalls()` switch on `name` (`:44-60`) and the `call.mock.calls.find(([, n]) => n === "meetings:book")?.[2]` form used for `sms:recordConsent` at `:95-98`; assert `toMatchObject({ smsOptIn: true })` for the checked case and `not.toHaveProperty("smsOptIn")` for unchecked.

**`claimBuildPlanPdf`** (`convex/meetings.ts:602-618`): insert `if (meeting.buildPlanPdfError === "sent_unconfirmed") return { claimed: false as const, duplicate: true as const, claimedAt: 0 };` after the `buildPlanPdfSentAt` check (`:609`). Reality check on callers: `sendAttendeePdf` treats `duplicate` as "fall through to the link text" (`lib/meetings.ts:176-181`), which is the desired behaviour (the text is earned by `sent_unconfirmed`, see `notify/route.ts:43`).

**Copy changes.** Invite text becomes `Your Spectrum Web Co meeting is booked: <link> <optout>`; booking hint `lib/content.ts:1160` becomes the CONTEXT decision 5 string verbatim (`Two texts at most: …You can opt out at any time.`). `components/draft/...` no; `components/booking/BookingFlow.tsx` renders `booking.smsOptIn.hint` (audit: `:224-228`), so no component edit is needed. `convex/lib/draft.ts` `SAY` lines (`:79-87`, SAY only for 29-01): update `smsConsent` if the copy no longer matches ("opted in to texts" still holds); add nothing for the no-opt-out case unless a new `reason` is returned to Ming (speak the existing `SAY.smsFailed`).

### 29-03

**`setPlan` change branch** (`convex/draft.ts:80-90`, current body `ctx.db.patch(meeting._id, { draft: mergeDraft(meeting.draft, { planId: args.planId }) })`). Copy the destructure-to-drop idiom (no existing helper deletes keys; `mergeDraft` at `:24-26` only spreads):

```ts
const current = meeting.draft;
if (current?.planId && current.planId !== args.planId) {
  const { shapeChoice: _s, confirmed: _c, ...kept } = current;      // eslint: check no-unused-vars config for the `_` prefix
  await ctx.db.patch(meeting._id, { draft: { ...kept, planId: args.planId } });
} else { …existing merge… }
```

Convex `patch` with a `draft` object **replaces the nested object** (the schema field is `v.optional(v.object({…}))`, `convex/schema.ts:73-90`), so omitting keys deletes them. `openQuestion` is NOT cleared (CONTEXT lists it as plan-agnostic; audit B2 suggested also dropping it, CONTEXT overrides). `confirmCard` (`:183-194`) and `chooseShape` (`:92-103`) use the same `mergeDraft`.

**`plan.pdf` route `cardUrl`.** Compute as in the mailer path (see §5). `PlanCard` type at `route.ts:11` already has `siteUrl`.

**`build-plan-pdf.tsx`.** `CONFIRMED_MARKER` (`:60`) is the only definition; rename value to `"Your pick:"` (the `lib/ming-build-plan-scene.ts:61` guard list pushes only `label/spoken`, not the marker). The doc render uses `confirmed` style at `:56` (`fontWeight: "bold"`).

### 29-04

**`CallAgenda.tsx:34`**: `` `${agenda.answered} of ${agenda.total} topics noted` `` (CONTEXT decision 9). **Both** the progressbar `aria-label` (`:66`) and the live paragraph (`:97`) use `count`, so one const change covers them; the compact variant (`:47`) stays "N of M". Then update the three assertions listed in T9.

**`MingRoom.tsx:389`**: `buildCallScene({ planId: activePlanId, shapeChoice, chapterSlug: chapter?.slug ?? null, beats: card })` where `card?: DiscoveryInput` (`:54`). `CallSceneInput.beats` is typed `DiscoveryBeats & { openQuestion?: string }` (`lib/call-scene.ts:48`); `DiscoveryInput` (`lib/discovery-checklist.ts:30-40`) is a superset with the same key names, so it type-checks as an argument (extra keys on a non-literal are allowed). `sceneStamp` (`MingRoom.tsx:388`) keys the remote scene cache on plan/shape/chapter only: beats are not in the stamp, which is existing behaviour (the remote scene arrives from `genui` with `beats: card`); do not widen the stamp unless the test needs it. `localScene` recomputes every render, so no memo trap.

### 29-02

Venue edits: copy language from the current source of truth. Room-venue sentences already exist at `lib/content.ts:187` ("Intro calls run in an embedded video room on this site, so you can join from any browser…") and `docs/ming/09:107`; the room workflow is in `convex/meetings.ts` (`book`/`arrange`/`summon`), `convex/room.ts`, `lib/meetings.ts`. For docs/08 rewrite the "They ask for slides on Google Meet" section (`:65-69`) from `docs/ming/09:107-109,132` (`presentation` tool shows a chapter deck on the Tavus surface; she must not claim a slide is visible unless it is). Keep the `docs/ming/07:33-35` and `10:19` rewrites in sync with `BUILD_PLANS["video-intake"].firstSlice` ("one form, one room, one agent and one recap inbox"), because `lib/ming-mock-meetings.test.ts:91-95` asserts the mock docs 13-17 contain the catalogue `spoken` and `firstSlice` verbatim; docs 07 and 10 are not under that test, so the planner should consider extending the venue guard with a `firstSlice` check for them.

---

## Shared Patterns

### Constant-time key compare with empty-key fail-closed
**Source:** `lib/tavus.ts:15-20`
```ts
export function sameKey(given: string, expected: string) {
  if (!expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
```
**Apply to:** `app/api/sms/inbound/route.ts`. Existing precedent for "key query OR header": `lib/tavus-tool-body.ts:31-41`. Notify-style header-only: `app/api/meetings/notify/route.ts:11` (`sameKey(request.headers.get("x-site-key") ?? "", siteKey("notify"))`).

### Empty 401
**Source:** `lib/tavus-tool-body.ts:43-45` `new Response(null, { status: 401 })`; asserted as `expect(res.status).toBe(401); expect(await res.text()).toBe("")` (`capture-beat/route.test.ts:28-34`, `webhook/route.test.ts:70-77`).

### Route test mocking of Convex
**Source:** `vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }))` (webhook `:5`, capture-beat `:5`). If the route (or its imports) also needs `ConvexUnavailable`, copy the class stub from `app/api/meetings/route.test.ts:3-6`. `vi.mocked(convexCall)`, `mockReset()` in `beforeEach`, `mockImplementation(async (_kind, name) => …)` switch on the function name for multi-call flows (`send-resource/route.test.ts:250-256`). Env: `vi.stubEnv` in `beforeEach` + `vi.unstubAllEnvs()` in `afterEach`; fetch: `vi.stubGlobal("fetch", fetcher)` + `vi.unstubAllGlobals()`; time: `vi.useFakeTimers(); vi.setSystemTime(new Date("2026-10-09T03:00:00Z"))` (03:00Z = 14:00 Sydney, outside quiet hours; 12:00Z = 23:00 Sydney, inside; `lib/sms.test.ts:134-138`).

### SMS consent / claim-then-confirm (at-most-once)
**Source:** `lib/meetings.ts:233-320`, `app/api/meetings/route.ts:64-114`, `convex/sms.ts:78-126`. Order of gates is part of the contract; any new gate must run **before** `sms:recordInviteSms` and every failure after the claim must `sms:releaseInviteSms`; a provider success must `sms:confirmInviteSms` even when later writes fail.

### Logging without PII
`console.error("<event>", { hop: "plan-sms", id: meeting._id })` or `{ reason }`; never phone, email, name in new logs except the booking route's existing `{ name }` lines.

### BANNED guard on anything that reaches a screen or PDF
`BANNED` from `@/convex/lib/draft` (`convex/lib/draft.ts:19`); used as `expect(text).not.toMatch(BANNED)` in tests (`lib/ming-mock-meetings.test.ts:98-100`, `lib/ming-plans.test.ts:49-58`, `lib/discovery-prompts.test.ts:8`). New fixed copy in `lib/sms.ts`/PDF/agenda must be re-checked by an existing test or a new one; `lib/discovery-checklist.test.ts` already re-checks the checklist questions.

---

## No Analog Found

| File | Role | Data flow | Reason / fallback |
|------|------|-----------|-------------------|
| Deck PDF patcher or generator (`docs/ming/presentations/*.pdf`, optional script under `scripts/`) | utility | file-I/O | No in-repo code writes raw PDF 1.4. Nearest: `@react-pdf/renderer` in `lib/build-plan-pdf.tsx` (compressed output, would change deck format and size; also `renderToBuffer` is Node-only) and the raw-byte inspection helpers in `lib/build-plan-pdf.test.ts:22-36`. Planner's fallback per CONTEXT: patch the text streams and recompute `/Length` and the five xref offsets by hand (script it in a throwaway, delete after) or add a small deterministic generator under `scripts/` using only `node:fs`. Validate with `pdftotext` and `pdfinfo` (both installed at `/usr/bin`), and keep the structural test in §3. |
| Inbound-webhook secret in URL (provider has no signature) | auth | request-response | Closest is `authorised()` (Tavus keys in `?key=`/header) and `verifyWebhook` (`lib/webhook.ts`, Svix-style HMAC for Supabase hooks: **not** applicable, Mobile Message has no documented signature). Use the query/header + `sameKey` pattern in §1. |
| Cross-runtime key parity test | test | transform | No existing test imports both `lib/tavus` and `convex/lib/keys`; model in §3. |

---

## Metadata

**Analog search scope:** `app/api/**` (tavus webhook + tools, meetings, auth/sms-hook, gmail/inbound), `app/ming/**`, `app/meeting/[token]/plan.pdf`, `lib/**` (sms, meetings, tavus, recap, mailers, build-plan-pdf, call-*, discovery-*, ming-*), `convex/**` (sms, meetings, draft, schema, lib/keys, lib/sms, lib/draft), `components/draft/**`, `emails/MeetingRecap.tsx`, `docs/ming/**`, `docs/ming/presentations/*.pdf`, `scripts/tavus-pal.mjs`, `next.config.ts`, `proxy.ts`, `vitest.config.mts`, Next.js 16 `route.md`.
**Files scanned:** about 85 read or grepped; 68 test files exist in the repo (git-tracked count).
**Not read (per contract):** `.mcp.json`, `SUPABASE-*.md`, `convex/_generated/`, `supabase/migrations/`; no network, provider or git-mutating command was run (`pdftotext`/`pdfinfo` were run read-only on tracked PDFs).
**Pattern extraction date:** 2026-10-12

### Seams the orchestrator should resolve before dispatch
1. **Decision 7 file ownership:** `claimBuildPlanPdf` is in `convex/meetings.ts` (29-01 owns that file) but decision 7 is listed with draft/recap work; assign it to 29-01.
2. **T6:** in-call `sms-plan` needs `smsOptIn`: use `meetings:get`, not `draft:contactForResource` (29-03's file).
3. **T9 test overlap:** `lib/build-plan-pdf.test.ts` (29-03) pins "Confirmed"/"covered"; `lib/call-agenda-view.test.ts` (29-04) pins "questions covered". Each plan edits only its own file, but both rely on the exact CONTEXT decision 9 copy.
4. **29-05 reads 29-01's SUMMARY** for env names (`SMS_INBOUND_SECRET`, `MOBILE_MESSAGE_OPT_OUT_URL`) before editing `.env.example`.
