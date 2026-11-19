import { createLimiter } from "@/lib/auth/core/rate-limit";
import { account } from "@/lib/content";
import { recordIntake } from "@/lib/convex/server";
import { BodyError, readBody, reply, sameOriginRequest, text } from "@/lib/http";
import { mailRepoAccess } from "@/lib/mailers";
import { serverSupabase } from "@/lib/supabase/server";

const GITHUB = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 10;
const MAX_TRACKED = 5000;
// One limiter per route. It runs after validation so an invalid request never uses up the quota.
const limited = createLimiter({ windowMs: WINDOW_MS, max: MAX_PER_WINDOW, maxTracked: MAX_TRACKED });

export async function POST(request: Request) {
  if (!sameOriginRequest(request)) return reply({ ok: false, message: "Cross-site request refused." }, 403);
  const supabase = await serverSupabase();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return reply({ ok: false, message: "Sign in first." }, 401);
  let body: Record<string, unknown>;
  try {
    body = await readBody(request);
  } catch (error) {
    return reply({ ok: false, message: account.repos.failed }, error instanceof BodyError ? error.status : 400);
  }
  const github = text(body.github, 40).replace(/^@/, "");
  const note = text(body.note, 1000);
  if (!GITHUB.test(github)) return reply({ ok: false, message: account.repos.failed }, 422);
  if (limited(request, Date.now())) return reply({ ok: false, message: account.repos.failed }, 429);
  const { error } = await supabase.from("site_repo_requests").insert({ user_id: user.id, github_username: github, note: note || null });
  if (error) return reply({ ok: false, message: account.repos.failed }, 500);
  await supabase.from("site_profiles").update({ github_username: github, updated_at: new Date().toISOString() }).eq("id", user.id);
  const [owner] = await mailRepoAccess(user.email ?? undefined, github, note || undefined);
  recordIntake("repo-access", { userId: user.id, github });
  // The row is stored either way, but approval starts from the owner's mail; without it "sent" would be a promise
  // nobody is acting on, so the member is told it did not go through.
  if (!owner) {
    console.error("repo access owner notification failed", { hop: "repo-access-owner-mail" });
    return reply({ ok: false, message: account.repos.failed }, 503);
  }
  return reply({ ok: true, message: account.repos.sent, redirect: "/account#repos" });
}
