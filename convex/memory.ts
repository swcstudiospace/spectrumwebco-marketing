import { makeFunctionReference } from "convex/server";
import { v, type GenericId } from "convex/values";
import { internalAction, internalQuery } from "./lib/fn";
import { callNotes, hindsightConfig, isTransientHindsightFailure, retainNotes, type HindsightBank } from "./lib/hindsight";
import { memoryOff, participantTag } from "./lib/tavus";

type Id = GenericId<"meetings">;

// One write per intro call, decoupled from the email path. The tag is
// computed inside notes so the action, its args and its logs never carry
// the visitor's email (D-06).
export const RETAIN_RETRY_MS = 5 * 60_000;

const ref = {
  notes: makeFunctionReference<
    "query",
    { id: Id },
    { tag: string; items: { bank: HindsightBank; content: string }[] } | null
  >("memory:notes"),
  remember: makeFunctionReference<"action", { id: Id; attempt?: number; banks?: HindsightBank[] }, null>("memory:remember"),
};

export const notes = internalQuery({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => {
    if (memoryOff()) return null;
    const meeting = await ctx.db.get(args.id);
    if (!meeting?.email) return null;
    if (typeof meeting.emailVerifiedAt !== "number") return null;
    const items = callNotes(meeting.draft);
    if (!items.length) return null;
    return { tag: await participantTag(meeting.email), items };
  },
});

export const remember = internalAction({
  args: { id: v.id("meetings"), attempt: v.optional(v.number()), banks: v.optional(v.array(v.string())) },
  handler: async (ctx, args) => {
    const { id } = args;
    const attempt = args.attempt ?? 0;
    // Dormant config means no fetch and no log (D-07). Checked before the
    // query so a dormant deployment never touches the database for memory.
    const config = hindsightConfig();
    if (!config) return null;
    const found = await ctx.runQuery(ref.notes, { id });
    if (!found) return null;
    // On the single retry, retain only the banks that failed transiently:
    // a bank already retained must not be re-POSTed (a second failure log
    // would misattribute a failed retain to a call that was retained), and
    // a non-transient failure must not be re-logged by another bank's retry.
    const failed: HindsightBank[] = [];
    for (const item of found.items) {
      if (args.banks && !args.banks.includes(item.bank)) continue;
      const out = await retainNotes(config, item.bank, found.tag, `call-${id}`, item.content);
      if (!out.ok) {
        console.error("hindsight retain failed", { id, reason: out.reason });
        if (isTransientHindsightFailure(out.reason)) failed.push(item.bank);
      }
    }
    // D-11: at most one retry per call, transient reasons only. The
    // document_id upsert makes the rewrite idempotent.
    if (failed.length && attempt === 0)
      await ctx.scheduler.runAfter(RETAIN_RETRY_MS, ref.remember, { id, attempt: 1, banks: failed });
    // D-12: never throws, never patches the meeting.
    return null;
  },
});
