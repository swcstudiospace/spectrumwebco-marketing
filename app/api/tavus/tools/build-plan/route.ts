import { lookupPlan } from "@/lib/ming-plans";
import { authorised, loadTool, readToolBody, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const { conversationId, args } = readToolBody(await request.json().catch(() => null));
  const plan = toolText(args.plan) || toolText(args.planId);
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
