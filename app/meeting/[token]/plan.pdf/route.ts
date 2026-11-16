import { canonicalPlanId, cardPath, type DraftCard } from "@/convex/lib/draft";
import { renderBuildPlanPdf, renderSceneBuildPlanPdf } from "@/lib/build-plan-pdf";
import { site } from "@/lib/content";
import { convexCall } from "@/lib/convex/server";
import { checklistProgress } from "@/lib/discovery-checklist";
import { buildPlanScene } from "@/lib/ming-build-plan-scene";
import { lookupPlan } from "@/lib/ming-plans";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PlanCard = { name: string; planId?: string; draft?: DraftCard; siteUrl: string } | null;

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

// Not-found is for a card that does not exist. An outage or a render fault is a different answer, never cached.
function failure(status: 500 | 503, message: string) {
  return new Response(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{32}$/.test(token)) return notFound();
  let card: PlanCard;
  try {
    card = await convexCall<PlanCard>("query", "meetings:buildPlanForToken", { token });
  } catch (error) {
    // Convex is down, unconfigured or past its deadline: the draft may exist, so this is unavailable, not not-found.
    console.error("plan pdf lookup failed", { hop: "convex", reason: error instanceof Error ? error.name : "unknown" });
    return failure(503, "Plan unavailable");
  }
  // Canonical once (legacy ids map to their renamed plans) and bound for the
  // closures below: card is a let-bound query result, so property narrowing
  // would not survive into the fallback closure.
  const planId = canonicalPlanId(card?.planId);
  if (!card || !planId) return notFound();
  const draft = card.draft ? { ...card.draft, planId } : card.draft;
  // Byte parity with the mailed PDF (D-08, T-29-19): the mailer renders with
  // the same cardUrl, built the same way, so the token download equals the
  // emailed attachment for the same draft.
  const cardUrl = `${(card.siteUrl || site.url).replace(/\/$/, "")}${cardPath(token)}`;
  // The same document the attendee email carries: the Phase 22 scene when it
  // builds, otherwise the text layout. Blocked content never leaks bytes.
  const scene = buildPlanScene(planId, draft ?? undefined);
  let pdf;
  try {
    pdf = scene
      ? await renderSceneBuildPlanPdf({
          name: card.name,
          scene,
          draft,
          cardUrl,
          checklist: checklistProgress(draft),
        })
      : await (async () => {
          const plan = lookupPlan(planId);
          if (!plan) return { ok: false as const, reason: "blocked" as const };
          return renderBuildPlanPdf({
            name: card.name,
            planTitle: plan.title,
            spoken: plan.spoken,
            firstSlice: plan.firstSlice,
            openQuestions: [...plan.openQuestions],
            boundaries: plan.boundaries,
            shapes: plan.shapes.map((shape) => ({ label: shape.label, spoken: shape.spoken })),
            draft,
            cardUrl,
          });
        })();
  } catch (error) {
    console.error("plan pdf render failed", { hop: "render", reason: error instanceof Error ? error.name : "unknown" });
    return failure(500, "PDF unavailable");
  }
  // Blocked content is refused on purpose: no bytes leave the server, and that is not a server fault.
  if (!pdf.ok) return notFound();
  return new Response(new Uint8Array(pdf.bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${planId}-build-plan.pdf"`,
      "X-Robots-Tag": "noindex",
      "Cache-Control": "no-store",
    },
  });
}
