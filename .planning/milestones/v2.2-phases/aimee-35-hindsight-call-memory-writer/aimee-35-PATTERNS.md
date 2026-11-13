# Phase 35: Hindsight Call Memory Writer - Pattern Map

**Mapped:** 2026-10-13
**Files analyzed:** 16 (4 new, 12 modified)
**Analogs found:** 16 / 16 (every analog is git-tracked source; none is a mirror)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `convex/lib/hindsight.ts` (new) | utility (provider client + pure builder) | request-response + transform | `app/api/tavus/tools/recall-hindsight/route.ts:7-36` (recall moved verbatim), `convex/lib/tavus.ts:125-170` (fetch + `AbortSignal.timeout` + timeout mapping), `convex/lib/draft.ts:157-172` (`readbackSay` labelled-line builder) | exact |
| `convex/lib/hindsight.test.ts` (new) | test (unit, pure + stubbed fetch) | transform | `convex/lib/draft.test.ts:1-38`, `convex/lib/tavus.test.ts:1-40` | exact |
| `convex/memory.ts` (new) | service (Convex `internalQuery` + `internalAction`) | event-driven (scheduled) + request-response | `convex/meetings.ts:299-302` (`getInternal`), `:517-520` + `:510-512` (`summon` self-reschedule), `:568-585` (`notify` fetch + log, never throws); `convex/voice.ts:1-33` (module header, refs) | exact |
| `convex/memory.test.ts` (new) | test (convex-test) | event-driven | `convex/meetings.test.ts:1-171` (glob, fetch stub, fake timers, `finishAllScheduledFunctions`), `convex/draft.test.ts:46-71` (seed), `lib/meetings-attendee.test.ts:335-355` (log-leak assertion) | exact |
| `convex/lib/tavus.ts` (modify: `memoryOff`) | utility | config read | `convex/lib/tavus.ts:3-4` (`tavusReady`, `voiceReady`) | exact |
| `convex/lib/tavus.test.ts` (modify, optional) | test | config read | `convex/lib/tavus.test.ts:73-79,111-116` | exact |
| `convex/meetings.ts` (modify: `ref.remember`, schedule) | service (mutation) | event-driven | `convex/meetings.ts:31-47` (ref table), `:443`, `:780` (`ctx.scheduler.runAfter(0, ref.notify, ...)` inside a mutation), `:642-653` (insertion point) | exact |
| `convex/meetings.test.ts` (modify: glob, env reset) | test | event-driven | itself, `:9-12`, `:159-171` | exact |
| `convex/draft.ts` (modify: `visitorTag`) | query | request-response | `convex/draft.ts:228-236` (itself), `:219-226` (`meetingForVoice` returns `{ id: meeting._id }`) | exact |
| `convex/draft.test.ts` (modify) | test (convex-test) | request-response | itself, `:39`, `:404-414`, `:416-447` | exact |
| `app/api/tavus/tools/recall-hindsight/route.ts` (modify) | route (Next.js tool) | request-response | itself; `lib/tavus-tool-body.ts:55-62` (`loadTool` log); `lib/meetings.ts:124-131` (`{ id }` log shape) | exact |
| `app/api/tavus/tools/recall-hindsight/route.test.ts` (modify) | test (route, mocked `convexCall`) | request-response | itself, `:1-30`, `:98-113` (console spy) | exact |
| `scripts/convex-env.mjs` (modify: `KEYS`) | config script | batch | itself, `:4-15` | exact |
| `.env.example` (modify: comment only) | config | n/a | itself, `:62-64` | exact |
| `MEETINGS-SETUP.md` (modify: Hindsight section) | docs | n/a | itself, `:119-120` (`### TAVUS_MEMORY`), `:158-169` (Convex env block) | exact |
| `docs/ming/09-tools-slides-and-voice.md` (modify: one sentence) | docs | n/a | itself, `:136` (`memory` paragraph) | exact |

Unchanged on purpose (do not edit): `app/api/tavus/webhook/route.ts`, `app/api/meetings/notify/route.ts`, `lib/meetings.ts`, `convex/schema.ts`, `scripts/tavus-pal.mjs` (keeps its literal bank enum at `:841`; a `.mjs` script cannot import TypeScript), `lib/env-example.test.ts` (passes unchanged: both names already listed and blank), `convex/_generated/`, `package.json`.

## Pattern Assignments

### `convex/lib/hindsight.ts` (utility, request-response + transform)

**Analog A, recall (move verbatim):** `app/api/tavus/tools/recall-hindsight/route.ts:7,10-36`
```ts
const BANKS = ["swc-customer-communication", "swc-solutions-architect"] as const;

export async function recallHindsight(bank: string, query: string, tag: string): Promise<string | null> {
  const base = process.env.HINDSIGHT_API_URL?.trim().replace(/\/$/, "");
  const key = process.env.HINDSIGHT_API_KEY?.trim();
  if (!base || !key) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`${base}/v1/default/banks/${bank}/memories/recall`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, types: ["world", "experience"], tags: [tag], tags_match: "any_strict" }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: { text?: unknown }[] };
    const text = (data.results ?? [])
      .map((item) => (typeof item.text === "string" ? item.text.trim() : ""))
      .filter(Boolean)
      .slice(0, 2)
      .join(" ");
    return text.slice(0, 500) || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
```
How to adapt:
- `BANKS` becomes `export const HINDSIGHT_BANKS = [...] as const;` plus `export type HindsightBank = (typeof HINDSIGHT_BANKS)[number];` (same tuple-plus-type idiom as `BEATS`/`Beat` at `convex/lib/draft.ts:3-4`).
- Lines 11-13 become `hindsightConfig(): { base: string; key: string } | null` (same `?.trim()` and trailing-slash strip).
- `recallNotes(config, bank, query, tag)` keeps the 4 s `AbortController`, body, `slice(0, 2)` and `slice(0, 500)` caps, but returns `{ ok: true; text: string | null } | { ok: false; reason: HindsightFailure }`: `!res.ok` -> `{ ok: false, reason: failureReason(res) }`; JSON parse failure -> `bad_response`; catch -> `failureReason(err)`; empty -> `{ ok: true, text: null }`.
- D-13: read `tags?: unknown` per result and keep only items where `Array.isArray(item.tags) && item.tags.includes(tag)` (missing `tags` is dropped).

**Analog B, provider fetch with timeout and error-name mapping:** `convex/lib/tavus.ts:129-157`
```ts
  let res: Response;
  try {
    res = await fetch("https://tavusapi.com/v2/conversations", {
      method: "POST",
      headers: { "x-api-key": process.env.TAVUS_API_KEY ?? "", "Content-Type": "application/json" },
      signal: AbortSignal.timeout(30_000),
      body: JSON.stringify({ ... }),
    });
  } catch (err) {
    if (err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError")) throw new Error("tavus_timeout");
    throw err;
  }
```
Apply to `retainNotes` (use `AbortSignal.timeout(60_000)`) and `failureReason`: the same `err.name === "AbortError" || err.name === "TimeoutError"` test maps to `"timeout"`, anything else thrown to `"network"`, a `Response` to `` `status_${res.status}` ``. Unlike `tavus.ts:159-167`, never read `res.text()` (a Hindsight 422 echoes the note text). `retainNotes` returns a result object and never throws (RESEARCH "Retain call" code example is the target shape).

**Analog C, pure labelled-line builder:** `convex/lib/draft.ts:157-172` (`readbackSay`)
```ts
export function readbackSay(draft: DraftCard) {
  const bits = [
    draft.goal ? `The goal is ${draft.goal}` : "",
    draft.constraints ? `Constraints: ${draft.constraints}` : "",
    draft.candidateArchitecture ? `The draft stack is ${draft.candidateArchitecture}` : "",
    ...
  ].filter(Boolean);
  if (!bits.length) return SAY.readbackEmpty;
  return `${bits.join(". ")}.${READBACK_TAIL}`;
}
```
`callNotes(draft: DraftCard | undefined)` follows this shape per bank: build `Label: text` lines from a fixed key list, `filter(Boolean)`, return nothing for a bank with no lines. Each beat first goes through `cleanBeat` (`convex/lib/draft.ts:130-135`) and the `EMAIL` regex from D-04:
```ts
export function cleanBeat(text: string, max = TEXT_MAX): { ok: true; text: string } | { ok: false; reason: "empty" | "blocked" } {
  const cleaned = text.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  if (!cleaned) return { ok: false, reason: "empty" };
  if (BANNED.test(cleaned)) return { ok: false, reason: "blocked" };
  return { ok: true, text: cleaned };
}
```
Imports for the new module (relative, as other `convex/lib` files do, so both Convex and the Next route can load it):
```ts
import { cleanBeat, TEXT_MAX, type DraftCard } from "./draft";
```
The headers and labels are fixed by D-04; `hindsight.test.ts` asserts none matches `BANNED`.

---

### `convex/lib/hindsight.test.ts` (unit test, pure + stubbed fetch)

**Analog:** `convex/lib/draft.test.ts:1-37` (pure, table-driven), `convex/lib/tavus.test.ts:1-40` (env + fetch stub)
```ts
import { describe, expect, it } from "vitest";
import { cleanBeat, paceLine, readbackSay, SAY, screenObserved } from "./draft";

describe("cleanBeat", () => {
  it("rejects spoken money, amounts, rates and effort", () => {
    for (const line of ["about fifty k", "50k a month", /* ... */]) {
      expect(cleanBeat(line), line).toEqual({ ok: false, reason: "blocked" });
    }
  });
```
```ts
function installFetch() {
  const calls: { url: string; init?: RequestInit }[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => { calls.push({ url, init }); return new Response(..., { status: 200 }); }));
  return calls;
}
beforeEach(() => {
  vi.stubEnv("TAVUS_API_KEY", "key");
  delete process.env.TAVUS_MEMORY;
});
```
Cover: bank split per D-03; banned, empty and email-bearing beats dropped whole; empty draft -> `[]`; no `BANNED` in headers or output; `failureReason` for `new Response(null, { status: 503 })`, an error named `TimeoutError`, one named `AbortError`, and a plain `TypeError` -> `network`; `hindsightConfig()` null for blank or whitespace env. Runs in the `convex` vitest project (edge-runtime), so `Response`, `AbortSignal.timeout` and `crypto.subtle` exist.

---

### `convex/memory.ts` (service, scheduled internalAction + internalQuery)

**Module header analog:** `convex/voice.ts:1-7,28-29`
```ts
import { makeFunctionReference } from "convex/server";
import { v, type GenericId } from "convex/values";
import { action, internalMutation, type ActionCtx } from "./lib/fn";
import { siteKey } from "./lib/keys";
import { startConsentedVoice } from "./lib/tavus";

type Id = GenericId<"meetings">;

const claimVoiceRef = makeFunctionReference<"mutation", { id: string }, Claim>("voice:claimVoice");
const releaseVoiceRef = makeFunctionReference<"mutation", { id: Id }, null>("voice:releaseVoice");
```
For memory.ts: import `internalAction, internalQuery` from `./lib/fn`; `participantTag, memoryOff` from `./lib/tavus`; `callNotes, hindsightConfig, retainNotes, type HindsightBank, type HindsightFailure` from `./lib/hindsight`. Refs: `notes: makeFunctionReference<"query", { id: Id }, { tag: string; items: { bank: HindsightBank; content: string }[] } | null>("memory:notes")` and `remember: makeFunctionReference<"action", { id: Id; attempt?: number }, null>("memory:remember")`.

**internalQuery analog:** `convex/meetings.ts:299-302`
```ts
export const getInternal = internalQuery({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => ctx.db.get(args.id),
});
```
plus the async tag in a query from `convex/draft.ts:228-236` (`return { tag: await participantTag(meeting.email) };`). `memory:notes` returns `null` when `memoryOff()`, no meeting, no `email`, or `callNotes(meeting.draft)` is empty; otherwise `{ tag, items }`. The email never leaves the query.

**internalAction that fetches, logs and never throws:** `convex/meetings.ts:568-585`
```ts
export const notify = internalAction({
  args: { id: v.id("meetings"), kind: v.union(...) },
  handler: async (ctx, args) => {
    const meeting = await ctx.runQuery(ref.get, { id: args.id });
    if (!meeting) return null;
    ...
    try {
      const res = await fetch(`${base}/api/meetings/notify`, { ... });
      if (!res.ok) console.error("meetings notify rejected", { id: args.id, status: res.status });
    } catch (err) {
      console.error("meetings notify failed", { id: args.id, error: errorText(err) });
    }
    return null;
  },
});
```
Copy the shape (runQuery, early `return null`, log `{ id, ... }`, always `return null`), but log only `console.error("hindsight retain failed", { id, reason })` (no `error: errorText(err)`; FIX-06 forbids free text).

**Self-reschedule with a bound:** `convex/meetings.ts:510-512,517-520`
```ts
    const { retry } = await ctx.runMutation(ref.finish, { id, error, claimedAt: meeting.roomClaimedAt });
    if (retry) await ctx.scheduler.runAfter(RETRY_MS, ref.summon, { id });
...
export const summon = internalAction({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => summonMeeting(ctx, args.id),
});
```
memory.ts: `export const RETAIN_RETRY_MS = 5 * 60_000;` (exported constant like `RETRY_MS` at `convex/meetings.ts:16`), args `{ id: v.id("meetings"), attempt: v.optional(v.number()) }`, and `if (retry && attempt === 0) await ctx.scheduler.runAfter(RETAIN_RETRY_MS, ref.remember, { id, attempt: 1 })`. Transient set per D-11 (`timeout`, `network`, `status_408`, `status_429`, `status_5xx`). Target body: RESEARCH "The writer (convex/memory.ts)" code example. Order: `hindsightConfig()` first (no query when dormant), then `ctx.runQuery(ref.notes, { id })`.

---

### `convex/memory.test.ts` (convex-test, event-driven)

**Module glob + harness analog:** `convex/meetings.test.ts:1-12,113-171`
```ts
/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeFunctionReference } from "convex/server";
import schema from "./schema";

const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./meetings.ts", "./lib/*.ts", "./crons.ts", "./voice.ts", "./room.ts"]),
};
```
memory.test.ts glob: `["./memory.ts", "./meetings.ts", "./lib/*.ts"]` (it drives `meetings:tavusEvent` for the scheduling tests).
```ts
function installFetch() {
  calls = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url: String(url), init });
    ...
    const timedOut = new Error("The operation timed out");
    timedOut.name = "TimeoutError";
    throw timedOut;
    ...
    return new Response("unexpected", { status: 500 });
  }));
}
beforeEach(() => {
  vi.useFakeTimers();
  process.env.SITE_SERVER_SECRET = SECRET;
  ...
  installFetch();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
```
Run scheduled work with `await t.finishAllScheduledFunctions(vi.runAllTimers);` (used at `convex/meetings.test.ts:188`). Set and delete `HINDSIGHT_API_URL`, `HINDSIGHT_API_KEY`, `TAVUS_MEMORY` in `beforeEach` (direct `process.env`, as `:165-170` does).

**Seed analog:** `convex/draft.test.ts:46-71`
```ts
async function seed() {
  const t = convexTest(schema, modules);
  await t.run((ctx) =>
    ctx.db.insert("meetings", {
      name: "Ada Lovelace", email: "ada@example.com", phone: "0400000000", topic: "Ship a Product", notes: "secret notes",
      mode: "scheduled", startsAt: Date.now(), endsAt: Date.now() + 30 * 60_000, timezone: "Australia/Sydney",
      siteUrl: "https://example.test", status: "live", tavusConversationId: "conv1", voiceConversationId: "voice1",
      cardToken: TOKEN, voiceUrl: "https://tavus.daily.co/voice-room", attempts: 0, lastError: "", createdAt: Date.now(),
    }),
  );
  return t;
}
```
Add `draft: { goal, constraints, candidateArchitecture, firstSlice, openQuestion, confirmed, splitA, observedOnScreen, ... }` so the test proves only the D-03 beats leave. Invoke internals with `makeFunctionReference<"action", ...>("memory:remember")` and `t.action(...)`.

**Log-leak assertion analog:** `lib/meetings-attendee.test.ts:336-354`
```ts
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      ...
      expect(logged).toHaveBeenCalledWith("meeting plan sms consent lookup failed", { hop: "plan-sms", id: "meet1" });
      expect(JSON.stringify(logged.mock.calls)).not.toMatch(/61412345678|0412 ?345 ?678/);
    } finally {
      logged.mockRestore();
    }
```
Use `toHaveBeenCalledWith("hindsight retain failed", { id, reason: "status_503" })` and `JSON.stringify(logged.mock.calls)` not containing the email, the tag, the bank, the URL or any note text. The round-trip fake Hindsight (CONTEXT "Specific Ideas") lives inside the same `vi.fn` fetch stub, branching on `/memories/recall` vs `/memories`; recall is exercised by importing `recallNotes` from `./lib/hindsight` directly.

---

### `convex/lib/tavus.ts` (modify: `memoryOff`)

**Analog:** `convex/lib/tavus.ts:3-4`
```ts
export const tavusReady = () => Boolean(process.env.TAVUS_API_KEY && process.env.TAVUS_PAL_ID);
export const voiceReady = () => Boolean(process.env.TAVUS_API_KEY && process.env.TAVUS_OUTBOUND_PAL_ID);
```
Add `export const memoryOff = () => process.env.TAVUS_MEMORY === "off";` beside them. Replace the two inline checks at `:137` and `:213`:
```ts
        ...(process.env.TAVUS_MEMORY === "off" ? {} : { participant_tags: [await participantTag(visit.email)] }),
```
with `...(memoryOff() ? {} : { participant_tags: [...] })`. Existing tests `convex/lib/tavus.test.ts:73-79` and `:111-116` ("omits participant_tags when TAVUS_MEMORY is off") already pin the behaviour; a direct `memoryOff()` case (exact `"off"` only; `"OFF"`, blank, unset -> false) may be added in the same file.

---

### `convex/meetings.ts` (modify: ref entry + schedule)

**Ref table analog:** `convex/meetings.ts:44-46`
```ts
  summon: makeFunctionReference<"action", { id: Id }, string>("meetings:summon"),
  notify: makeFunctionReference<"action", { id: Id; kind: "failed" | "recap" | "voice-recap" | "attendee-pdf" | "plan-sms" }, null>("meetings:notify"),
};
```
Add `remember: makeFunctionReference<"action", { id: Id; attempt?: number }, null>("memory:remember"),` as the last entry.

**Schedule-from-mutation analog:** `convex/meetings.ts:442-443`
```ts
    await ctx.db.patch(args.id, { status: "failed", lastError: args.error });
    await ctx.scheduler.runAfter(0, ref.notify, { id: args.id, kind: "failed" });
```
**Insertion point:** `convex/meetings.ts:642-653` (meet branch only; the voice branch at `:602-617` stays untouched per D-02). After `if (Object.keys(fields).length) await ctx.db.patch(meeting._id, fields);` at `:651` add `if (!meeting.transcript) await ctx.scheduler.runAfter(0, ref.remember, { id: meeting._id });`, before the `return` at `:652`. No change to the return value.

---

### `convex/meetings.test.ts` (modify)

- `:9-12` glob: add `"./memory.ts"` (Pitfall 1).
- `:159-171` `beforeEach`: add `delete process.env.HINDSIGHT_API_URL; delete process.env.HINDSIGHT_API_KEY;` next to the existing `delete process.env.SITE_URL;` (Pitfall 3). The fetch stub's `new Response("unexpected", { status: 500 })` at `:148` stays the fallback.

---

### `convex/draft.ts` (modify: `visitorTag`)

**Analog (itself):** `convex/draft.ts:228-236`
```ts
export const visitorTag = query({
  args: { secret: v.string(), conversationId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting?.email) return null;
    return { tag: await participantTag(meeting.email) };
  },
});
```
and the id-return shape from `meetingForVoice` at `:219-226`: `return meeting ? { id: meeting._id } : null;`.
Change: `if (memoryOff()) return null;` after `guard` (guard stays first so a wrong secret still throws), and `return { tag: await participantTag(meeting.email), id: meeting._id };`. Extend the import at `:12` to `import { memoryOff, participantTag } from "./lib/tavus";`.

---

### `convex/draft.test.ts` (modify)

- `:39` ref type -> `{ tag: string; id: string } | null`.
- `:404-408`: `toEqual({ tag: expected })` becomes `toMatchObject({ tag: expected })` plus an `id` assertion; both conversation ids resolve to the same `id`.
- `:445` `expect(adaLater).toEqual(ada)` must become `expect(adaLater?.tag).toBe(ada?.tag)` (different meetings now carry different ids); `:446` "no `@`" assertion stays.
- New case: `process.env.TAVUS_MEMORY = "off"` -> `visitorTag` returns `null`; reset in `beforeEach` (`:42-44`) with `delete process.env.TAVUS_MEMORY`.

---

### `app/api/tavus/tools/recall-hindsight/route.ts` (modify)

**Analog (itself):** `:1-2,39-53`
```ts
import { cleanBeat } from "@/convex/lib/draft";
import { authorised, loadTool, readToolBody, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";
...
  const found = await loadTool<{ tag: string } | null>("query", "draft:visitorTag", { secret: toolSecret(), conversationId });
  if (!found.ok || !found.value) return speak({ ok: false, reason: "missing", say: FAIL });
  const memory = await recallHindsight(bank, query, found.value.tag);
  if (!memory) return speak({ ok: false, reason: "empty", say: FAIL });
  const cleaned = cleanBeat(memory);
```
Changes: delete the local `BANKS` and `recallHindsight` (lines 7, 10-36); `import { HINDSIGHT_BANKS, hindsightConfig, recallNotes } from "@/convex/lib/hindsight";` (same alias style as the `@/convex/lib/draft` import); `loadTool<{ tag: string; id: string } | null>`; `const config = hindsightConfig(); if (!config) return speak({ ok: false, reason: "empty", say: FAIL });` (dormant, no log, matching today's first test); on `{ ok: false, reason }` log once and speak FAIL.

**Log style analog:** `lib/meetings.ts:131` and `lib/tavus-tool-body.ts:59`
```ts
    console.error("meeting recap failed", { hop: "mail", id: meeting._id, channel });
    console.error("tavus tool failed", { name, error: err instanceof Error ? err.message : String(err) });
```
Use exactly `console.error("hindsight recall failed", { id: found.value.id, reason: out.reason });` (no `error`, no bank, tag or query).

---

### `app/api/tavus/tools/recall-hindsight/route.test.ts` (modify)

**Analog (itself):** `:1-30` (mock `convexCall`, `vi.stubEnv`, `fetchMock`) and `:98-113` (console spy with `try/finally` restore)
```ts
vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
...
  beforeEach(() => {
    callTool.mockReset();
    callTool.mockResolvedValue({ tag: "swc-fixture-tag" });
  });
...
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      ...
    } finally {
      logged.mockRestore();
    }
```
Update the default mock to `{ tag: "swc-fixture-tag", id: "meet1" }` and the `:79-82` implementation to return `{ tag, id }`. The existing fixture results lack `tags`, so after D-13 every success fixture must carry `tags: [<requested tag>]` (for example `{ text: "Next.js on Vercel...", tags: ["swc-fixture-tag"] }`) or it is filtered out. New cases: 500 -> `{ id: "meet1", reason: "status_500" }`; a rejected fetch with `name = "AbortError"` -> `timeout`; `new Response("not json")` -> `bad_response`; a result without `tags` or with another tag is not spoken; no log for dormant config, null visitor and empty results; `JSON.stringify(logged.mock.calls)` contains neither the tag nor the query.

---

### `scripts/convex-env.mjs` (modify)

**Analog (itself):** `:4-15`
```js
const KEYS = [
  "SITE_SERVER_SECRET",
  ...
  "TAVUS_FACE_ID",
  "TAVUS_MEMORY",
];
```
Append `"HINDSIGHT_API_URL",` and `"HINDSIGHT_API_KEY",` after `"TAVUS_MEMORY"`. The loop at `:29-37` already skips unset names.

### `.env.example` (modify)

**Analog (itself):** `:62-64`
```
# Hindsight recall bank (optional; recall stays dormant until a writer exists)
HINDSIGHT_API_URL=
HINDSIGHT_API_KEY=
```
Reword only the comment line (D-14 wording); both values stay blank (`lib/env-example.test.ts` "carries values only for the documented non-secret defaults").

### `MEETINGS-SETUP.md` (modify)

**Analog (itself):** `:119-120`
```
### TAVUS_MEMORY
`TAVUS_MEMORY` is on by default: both conversation creates send `participant_tags` with a hashed tag (...) Set `TAVUS_MEMORY=off` and the `participant_tags` key is omitted entirely, making every call stateless.
```
Add a `### Hindsight call memory` section right after it in the same one-paragraph style: what is written (D-03 beats), which bank, the tag, `document_id` `call-<meetingId>`, that `TAVUS_MEMORY=off` also stops the writer and recall, the two log lines with `{ id, reason }`, and that `status_404` before the first write is expected (Pitfall 4). Extend the `:161-168` env block with `npx convex env set HINDSIGHT_API_URL ...` and `npx convex env set HINDSIGHT_API_KEY ...`, noting both are also set in Vercel for recall.

### `docs/ming/09-tools-slides-and-voice.md` (modify)

**Analog (itself):** `:136`
```
`memory` is on: notes carry across calls booked with the same email address, keyed by a hashed participant tag the visitor's address never appears in. ...
```
Append one sentence here (D-14): after an intro call, the card's notes are written to the `swc-customer-communication` and `swc-solutions-architect` banks under the same hashed tag. No price, date, effort or team size in the sentence.

## Shared Patterns

### Blank-safe server env read
**Source:** `app/api/tavus/tools/recall-hindsight/route.ts:11-13`
**Apply to:** `hindsightConfig()` (used by `memory:remember` and the route)
```ts
  const base = process.env.HINDSIGHT_API_URL?.trim().replace(/\/$/, "");
  const key = process.env.HINDSIGHT_API_KEY?.trim();
  if (!base || !key) return null;
```
Keep the literal `process.env.NAME` form: `lib/env-example.test.ts:33-39` scans for it.

### Failure log shape
**Source:** `convex/meetings.ts:580-582`, `lib/meetings.ts:131,197`
**Apply to:** `convex/memory.ts`, the recall route
```ts
      if (!res.ok) console.error("meetings notify rejected", { id: args.id, status: res.status });
      console.error("meeting build plan pdf failed", { hop: "build-plan-pdf", id: meeting._id });
```
Message is a fixed `"<what> failed"` string; the object carries `id` plus a closed-set field. For this phase the only extra key is `reason` (never `error`, `err.message`, body, URL, bank, tag, query or text).

### Memory switch
**Source:** `convex/lib/tavus.ts:3-4` style; behaviour pinned by `convex/lib/tavus.test.ts:73-79,111-116`
**Apply to:** `startRoom`, `startConsentedVoice`, `memory:notes`, `draft:visitorTag`
```ts
export const memoryOff = () => process.env.TAVUS_MEMORY === "off";
```

### Content guard
**Source:** `convex/lib/draft.ts:19-37,130-135` (`TEXT_MAX`, `BANNED`, `cleanBeat`)
**Apply to:** `callNotes` (write side) and the recall route (read side, already at `route.ts:50-51`). No new regex list beyond D-04's single email-shape test.

### Convex function wrappers and refs
**Source:** `convex/lib/fn.ts:24-29`, `convex/meetings.ts:31-47`
**Apply to:** `convex/memory.ts`, `convex/meetings.ts`
```ts
export const internalQuery: QueryBuilder<DataModel, "internal"> = internalQueryGeneric;
export const internalAction: ActionBuilder<DataModel, "internal"> = internalActionGeneric;
```
Always import builders from `./lib/fn` (never `./_generated/server`), and reference functions with `makeFunctionReference<"kind", Args, Return>("module:name")` (no `api`/`internal` from `_generated`; do not run `npx convex codegen`).

### Test env and fetch stubbing
**Source:** convex suites set `process.env` directly (`convex/meetings.test.ts:165-170`, `convex/draft.test.ts:42-44`); route suites use `vi.stubEnv` + `vi.unstubAllEnvs()` (`route.test.ts:27-31`); fetch via `vi.stubGlobal("fetch", vi.fn(...))`.
**Apply to:** all new and modified tests. Tests prove behaviour (requests sent, logs written, values returned); no source-text scans.

## No Analog Found

None. The only element with no in-repo precedent is the Hindsight retain request body itself (`items[].tags`, `document_id`, `timestamp: "unset"`); the planner takes it from RESEARCH "Retain call (convex/lib/hindsight.ts)" and D-05.

## Metadata

**Analog search scope:** `convex/`, `convex/lib/`, `app/api/tavus/`, `lib/`, `scripts/`, `.env.example`, `MEETINGS-SETUP.md`, `docs/ming/09-tools-slides-and-voice.md`
**Files scanned:** 22
**Tracked-source gate:** all analog paths confirmed with `git ls-files` (HEAD `0103172`)
**Pattern extraction date:** 2026-10-13
