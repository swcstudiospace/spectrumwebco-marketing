import { account, newsletterPage } from "@/lib/content";
import { BodyError, canonicalOrigin, readBody, reply, text } from "@/lib/http";
import { lookup, subscribe, unsubscribe } from "@/lib/newsletter";
import { dbReady } from "@/lib/supabase/rpc";
import { serverSupabase } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await serverSupabase();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return reply({ ok: false, message: "Sign in first." }, 401);
  if (!user.email) return reply({ ok: false, message: account.newsletter.needsEmail }, 422);
  if (!dbReady()) return reply({ ok: false, message: newsletterPage.states.failed }, 503);
  let body: Record<string, unknown>;
  try {
    body = await readBody(request);
  } catch (error) {
    return reply({ ok: false, message: newsletterPage.states.failed }, error instanceof BodyError ? error.status : 400);
  }
  try {
    if (text(body.action, 20) === "unsubscribe") {
      const row = await lookup(user.email);
      if (row.token) await unsubscribe(row.token);
      await supabase.from("site_profiles").update({ newsletter: false, updated_at: new Date().toISOString() }).eq("id", user.id);
      return reply({ ok: true, message: newsletterPage.states.unsubscribed, redirect: "/account#newsletter" });
    }
    const status = await subscribe(user.email, "account", canonicalOrigin());
    await supabase.from("site_profiles").update({ newsletter: true, updated_at: new Date().toISOString() }).eq("id", user.id);
    return reply({ ok: true, message: newsletterPage.states[status], redirect: "/account#newsletter" });
  } catch {
    return reply({ ok: false, message: newsletterPage.states.failed }, 500);
  }
}
