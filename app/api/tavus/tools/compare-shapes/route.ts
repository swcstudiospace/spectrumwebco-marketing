import { canonicalPlanId, SAY } from "@/convex/lib/draft";
import { compareShapes, shapeSpoken } from "@/lib/ming-plans";
import { authorised, loadTool, readToolRequest, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function choiceOf(value: unknown) {
  return value === "a" || value === "b" ? value : "";
}

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const body = await readToolRequest(request);
  if (!body.ok) return speak({ ok: false, reason: "too_large" }, 413);
  const { conversationId, args } = body;
  // The PAL may still emit pre-rename ids; unknown ids stay raw and are refused below.
  const rawPlan = toolText(args.plan) || toolText(args.planId);
  const plan = canonicalPlanId(rawPlan) ?? rawPlan;
  const choice = choiceOf(args.choice);
  const shapes = compareShapes(plan);
  if (!shapes) return speak({ ok: false, reason: "plan", say: SAY.compareNone });
  if (!choice) {
    return speak({
      ok: true,
      plan,
      title: shapes.title,
      shapes: shapes.shapes.map((shape) => ({ id: shape.id, label: shape.label, spoken: shape.spoken })),
      say: SAY.compareIntro,
    });
  }
  if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
  const spoken = shapeSpoken(plan, choice);
  if (!spoken) return speak({ ok: false, reason: "choice", say: SAY.compareNone });
  const loaded = await loadTool<{ ok: true } | { ok: false; reason: "missing" | "plan" | "choice" }>("mutation", "draft:chooseShape", {
    secret: toolSecret(),
    conversationId,
    planId: plan,
    choice,
  });
  if (!loaded.ok) return speak({ ok: false, reason: "missing", say: SAY.missing });
  if (!loaded.value.ok) {
    const reason = loaded.value.reason === "missing" ? "missing" : "plan";
    return speak({ ok: false, reason, say: reason === "missing" ? SAY.missing : SAY.compareNone });
  }
  return speak({ ok: true, plan, choice, label: spoken.label, spoken: spoken.spoken, say: SAY.compareChosen });
}
