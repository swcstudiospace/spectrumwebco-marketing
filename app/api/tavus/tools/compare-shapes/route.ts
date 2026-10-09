import { SAY } from "@/convex/lib/draft";
import { compareShapes, shapeSpoken } from "@/lib/aimee-plans";
import { authorised, loadTool, readToolBody, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function choiceOf(value: unknown) {
  return value === "a" || value === "b" ? value : "";
}

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const { conversationId, args } = readToolBody(await request.json().catch(() => null));
  const plan = toolText(args.plan) || toolText(args.planId);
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
