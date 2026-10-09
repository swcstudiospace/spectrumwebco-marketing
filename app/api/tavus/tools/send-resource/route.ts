import { cardPath, isPlanId, SAY } from "@/convex/lib/draft";
import { site } from "@/lib/content";
import { mailResource } from "@/lib/mailers";
import { authorised, loadTool, readToolBody, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Contact = {
  id: string;
  name: string;
  email: string;
  cardToken?: string;
  resourcesSent: string[];
  siteUrl: string;
} | null;

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const { conversationId, args } = readToolBody(await request.json().catch(() => null));
  const plan = toolText(args.plan);
  if (!isPlanId(plan)) return speak({ ok: false, reason: "plan", say: SAY.compareNone });
  if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
  const found = await loadTool<Contact>("query", "draft:contactForResource", { secret: toolSecret(), conversationId });
  if (!found.ok || !found.value) return speak({ ok: false, reason: "missing", say: SAY.missing });
  const meeting = found.value;
  if (meeting.resourcesSent.includes(plan)) return speak({ ok: true, duplicate: true, say: SAY.resourceDuplicate });
  const origin = (meeting.siteUrl || site.url).replace(/\/$/, "");
  const deckUrl = `${origin}/ming/presentations/${plan}.pdf`;
  const cardUrl =
    meeting.cardToken && /^[a-f0-9]{32}$/.test(meeting.cardToken) ? `${origin}${cardPath(meeting.cardToken)}` : undefined;
  let sent = false;
  try {
    sent = await mailResource({ name: meeting.name, email: meeting.email, planId: plan, deckUrl, cardUrl });
  } catch {
    sent = false;
  }
  if (!sent) return speak({ ok: false, reason: "mail", say: SAY.resourceFailed });
  const marked = await loadTool<{ ok: true } | { ok: false; reason: string }>("mutation", "draft:markResourceSent", {
    secret: toolSecret(),
    conversationId,
    plan,
  });
  if (!marked.ok || !marked.value.ok) return speak({ ok: false, reason: "missing", say: SAY.missing });
  return speak({ ok: true, say: SAY.resourceSent });
}
