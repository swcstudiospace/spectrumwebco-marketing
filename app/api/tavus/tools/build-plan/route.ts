import { canonicalPlanId } from "@/convex/lib/draft";
import { lookupPlan } from "@/lib/ming-plans";
import { authorised, loadTool, readToolRequest, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const body = await readToolRequest(request);
  if (!body.ok) return speak({ ok: false, reason: "too_large" }, 413);
  const { conversationId, args } = body;
  // The PAL may still emit pre-rename ids; unknown ids stay raw and 404 below.
  const rawPlan = toolText(args.plan) || toolText(args.planId);
  const plan = canonicalPlanId(rawPlan) ?? rawPlan;
  const data = lookupPlan(plan);
  if (!data) return Response.json({ error: "unknown_plan" }, { status: 404 });

  if (conversationId) {
    await loadTool<{ ok: boolean }>("mutation", "draft:setPlan", {
      secret: toolSecret(),
      conversationId,
      planId: plan,
    });
  }

  return Response.json(data);
}
