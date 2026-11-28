import { cleanBeat, TEXT_MAX, type DraftCard } from "./draft";

// Banks the recall tool reads, moved verbatim from
// app/api/tavus/tools/recall-hindsight/route.ts.
export const HINDSIGHT_BANKS = ["swc-customer-communication", "swc-solutions-architect"] as const;
export type HindsightBank = (typeof HINDSIGHT_BANKS)[number];

export function isHindsightBank(bank: string): bank is HindsightBank {
  return (HINDSIGHT_BANKS as readonly string[]).includes(bank);
}

export type HindsightFailure = `status_${number}` | "timeout" | "network" | "bad_response";

// Blank-safe read of the shared Hindsight env. Null means dormant: no fetch,
// no log. The direct property-access reads below keep lib/env-example.test.ts green.
export function hindsightConfig(): { base: string; key: string } | null {
  const rawBase = process.env.HINDSIGHT_API_URL?.trim();
  const base = rawBase?.replace(/\/+$/, "");
  const key = process.env.HINDSIGHT_API_KEY?.trim();
  if (!base || !key) return null;
  if (!base.startsWith("https://")) return null;
  return { base, key };
}

// Closed-set failure mapping. Never read res.text(): a Hindsight 422 echoes
// the offending input, which is the note text.
export function failureReason(input: Response | unknown): HindsightFailure {
  if (input instanceof Response) return `status_${input.status}`;
  if (input instanceof Error && (input.name === "TimeoutError" || input.name === "AbortError")) return "timeout";
  return "network";
}

// D-11: only these reasons earn the single scheduled retry.
export function isTransientHindsightFailure(reason: HindsightFailure): boolean {
  if (reason === "timeout" || reason === "network") return true;
  const match = /^status_(\d+)$/.exec(reason);
  if (!match) return false;
  const code = Number(match[1]);
  return code === 408 || code === 429 || (code >= 500 && code <= 599);
}

const EMAIL = /[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}/i;

// Whitespace-split (`ada@ example.com`, `ada @example.com`) and full-width
// (`ada＠example.com`) addresses escape EMAIL because cleanBeat collapses
// whitespace before the test runs. Probing a copy with whitespace removed
// and full-width @ folded hits the same drop path as a cleaned address;
// removing whitespace can only add drops (fail-closed), never retain more.
const EMAIL_PROBE = (text: string) => EMAIL.test(text.replace(/\s+/g, "").replace(/＠/g, "@"));

const NOTE_BANKS: { bank: HindsightBank; header: string; lines: [keyof DraftCard, string][] }[] = [
  {
    bank: "swc-customer-communication",
    header: "Notes from an intro call with Spectrum Web Co. Draft notes, not agreed scope.",
    lines: [
      ["goal", "Goal"],
      ["constraints", "Constraints"],
      ["openQuestion", "Open question"],
      ["confirmed", "The visitor confirmed"],
    ],
  },
  {
    bank: "swc-solutions-architect",
    header: "Architecture notes from an intro call with Spectrum Web Co. Draft, not agreed scope.",
    lines: [
      ["candidateArchitecture", "Candidate architecture"],
      ["firstSlice", "First slice"],
    ],
  },
];

// D-03/D-04: only these six draft beats leave Convex, one labelled line each.
// A blocked or empty beat drops; a beat carrying an email-shaped token drops
// whole, never redacted. A bank with no surviving beat yields no item.
export function callNotes(draft: DraftCard | undefined): { bank: HindsightBank; content: string }[] {
  if (!draft) return [];
  const out: { bank: HindsightBank; content: string }[] = [];
  for (const { bank, header, lines } of NOTE_BANKS) {
    const kept: string[] = [];
    for (const [key, label] of lines) {
      const raw = draft[key];
      if (!raw) continue;
      const cleaned = cleanBeat(raw, TEXT_MAX);
      if (!cleaned.ok) continue;
      // Check both: cleanBeat strips <>, so an obfuscated address in the raw
      // beat can become a real one only after cleaning. The probe also
      // covers whitespace-split and full-width addresses, which cleaning
      // would otherwise leave in a reconstructable split form.
      if (EMAIL_PROBE(raw) || EMAIL_PROBE(cleaned.text)) continue;
      kept.push(`${label}: ${cleaned.text}`);
    }
    if (kept.length) out.push({ bank, content: `${header}\n${kept.join("\n")}` });
  }
  return out;
}

// D-05: one synchronous retain per bank. document_id makes the write an
// upsert, so a retry or duplicate never adds a second copy. timestamp "unset"
// keeps event dates out of the extracted facts. Never throws.
export async function retainNotes(
  config: { base: string; key: string },
  bank: HindsightBank,
  tag: string,
  documentId: string,
  content: string,
): Promise<{ ok: true } | { ok: false; reason: HindsightFailure }> {
  try {
    const res = await fetch(`${config.base}/v1/default/banks/${bank}/memories`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ content, context: "Spectrum Web Co intro call notes", tags: [tag], document_id: documentId, timestamp: "unset" }],
      }),
      signal: AbortSignal.timeout(60_000),
    });
    return res.ok ? { ok: true } : { ok: false, reason: failureReason(res) };
  } catch (err) {
    return { ok: false, reason: failureReason(err) };
  }
}

export type RecallResult = { ok: true; text: string | null } | { ok: false; reason: HindsightFailure };

// D-09/D-13: the recall route's fetch, moved over. any_strict stays the
// primary control and results whose tags miss the requested tag are dropped
// (a result without tags is dropped: fail closed).
export async function recallNotes(
  config: { base: string; key: string },
  bank: HindsightBank,
  query: string,
  tag: string,
): Promise<RecallResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`${config.base}/v1/default/banks/${bank}/memories/recall`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, types: ["world", "experience"], tags: [tag], tags_match: "any_strict" }),
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, reason: failureReason(res) };
    let results: unknown;
    try {
      results = (await res.json())?.results;
    } catch {
      return { ok: false, reason: "bad_response" };
    }
    // Fail closed on any shape problem: a non-array results or a null item
    // must not throw into the transport catch and log network.
    if (!Array.isArray(results)) return { ok: false, reason: "bad_response" };
    if (results.some((item: unknown) => typeof item !== "object" || item === null)) return { ok: false, reason: "bad_response" };
    const isTagged = (item: object): item is { text?: unknown; tags: unknown[] } =>
      "tags" in item && Array.isArray(item.tags);
    const text = results
      .filter(isTagged)
      .filter((item) => item.tags.includes(tag))
      .map((item) => (typeof item.text === "string" ? item.text.trim() : ""))
      .filter(Boolean)
      .slice(0, 2)
      .join(" ");
    const sliced = text.slice(0, 500);
    return { ok: true, text: sliced || null };
  } catch (err) {
    return { ok: false, reason: failureReason(err) };
  } finally {
    clearTimeout(timer);
  }
}
