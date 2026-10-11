import { convexCall } from "@/lib/convex/server";
import { buildCallScene, sceneIsSafe, type CallScene } from "@/lib/call-scene";
import { refineCallScene } from "@/lib/call-scene-ai";
import { chapterSlug as knownChapter } from "@/lib/camera-deck";
import { lookupPlan } from "@/lib/ming-plans";
import { buildPlanScene } from "@/lib/ming-build-plan-scene";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Card = {
  goal?: string;
  constraints?: string;
  candidateArchitecture?: string;
  firstSlice?: string;
  openQuestion?: string;
  planId?: string;
  shapeChoice?: string;
};

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const token = text(body?.token);
  if (!/^[a-f0-9]{32}$/.test(token)) {
    return Response.json({ ok: false, reason: "token" }, { status: 400 });
  }

  let card: Card | null = null;
  try {
    card = await convexCall<Card | null>("query", "draft:publicCard", { token });
  } catch {
    card = null;
  }

  const requested = lookupPlan(text(body?.planId));
  const stored = card?.planId ? lookupPlan(card.planId) : null;
  const plan = requested ?? stored;
  const shape = plan && stored && plan.id === stored.id && (card?.shapeChoice === "a" || card?.shapeChoice === "b") ? card.shapeChoice : undefined;
  const scene = buildCallScene({
    planId: plan?.id ?? null,
    shapeChoice: shape,
    chapterSlug: knownChapter(body?.chapterSlug),
    beats: card ?? undefined,
  });
  // The scene-model allowlist the AI selection may name: read from the Phase
  // 22 builder (never edited here), so patterns and node ids the model
  // returns are validated against this plan and card, not trusted blindly.
  // Null when the plan is unknown or a banned line blocks the scene.
  const model = plan ? buildPlanScene(plan.id, card ?? undefined) : null;
  if (model) scene.sceneModel = model;
  const lines = Array.isArray(body?.lines) ? body.lines.slice(0, 8).flatMap((line) => {
    if (!line || typeof line !== "object") return [];
    const row = line as { who?: unknown; text?: unknown };
    return [{ who: text(row.who), text: text(row.text) }];
  }) : [];
  const refined = await refineCallScene(scene, lines);
  const safe: CallScene = sceneIsSafe(refined) ? refined : scene;
  return Response.json(safe);
}
