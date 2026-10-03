import { account } from "@/lib/content";
import { recordIntake } from "@/lib/convex/server";
import { readBody, reply, text } from "@/lib/http";
import { mailRepoAccess } from "@/lib/mailers";
import { serverSupabase } from "@/lib/supabase/server";

const GITHUB = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;

export async function POST(request: Request) {
  const supabase = await serverSupabase();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return reply({ ok: false, message: "Sign in first." }, 401);
  let body: Record<string, unknown>;
  try {
    body = await readBody(request);
  } catch {
    return reply({ ok: false, message: account.repos.failed }, 400);
  }
  const github = text(body.github, 40).replace(/^@/, "");
  const note = text(body.note, 1000);
  if (!GITHUB.test(github)) return reply({ ok: false, message: account.repos.failed }, 422);
  const { error } = await supabase.from("site_repo_requests").insert({ user_id: user.id, github_username: github, note: note || null });
  if (error) return reply({ ok: false, message: account.repos.failed }, 500);
  await supabase.from("site_profiles").update({ github_username: github, updated_at: new Date().toISOString() }).eq("id", user.id);
  await mailRepoAccess(user.email ?? undefined, github, note || undefined);
  recordIntake("repo-access", { userId: user.id, github });
  return reply({ ok: true, message: account.repos.sent, redirect: "/account#repos" });
}
