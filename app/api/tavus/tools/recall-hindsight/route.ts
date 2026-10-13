import { cleanBeat } from "@/convex/lib/draft";
import { authorised, loadTool, readToolBody, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BANKS = ["swc-customer-communication", "swc-solutions-architect"] as const;
const FAIL = "I don't have that in front of me. Ove will confirm it in writing.";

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

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const { conversationId, args } = readToolBody(await request.json().catch(() => null));
  const bank = toolText(args.bank);
  const query = toolText(args.query).slice(0, 300);
  if (!conversationId || !query || !(BANKS as readonly string[]).includes(bank)) {
    return speak({ ok: false, reason: "missing", say: FAIL });
  }
  const found = await loadTool<{ tag: string } | null>("query", "draft:visitorTag", { secret: toolSecret(), conversationId });
  if (!found.ok || !found.value) return speak({ ok: false, reason: "missing", say: FAIL });
  const memory = await recallHindsight(bank, query, found.value.tag);
  if (!memory) return speak({ ok: false, reason: "empty", say: FAIL });
  const cleaned = cleanBeat(memory);
  if (!cleaned.ok) return speak({ ok: false, reason: cleaned.reason, say: FAIL });
  return speak({ ok: true, bank, say: `From the notes: ${cleaned.text}` });
}
