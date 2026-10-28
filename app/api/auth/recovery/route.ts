import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { site } from "@/lib/content";
import { mailPasswordRecovery } from "@/lib/mailers";
import { supabaseUrl } from "@/lib/supabase/config";
import { serverSupabase } from "@/lib/supabase/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") || site.url.replace(/\/+$/, "");

    const body = (await req.json().catch(() => null)) as { email?: unknown } | null;
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    if (!EMAIL_RE.test(email)) return NextResponse.json({ ok: true });

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (serviceKey && supabaseUrl) {
      const admin = createClient(supabaseUrl, serviceKey);
      const { data } = await admin.auth.admin.generateLink({
        type: "recovery",
        email,
        options: { redirectTo: `${siteOrigin}/auth/confirm` },
      });
      const actionLink = data?.properties?.action_link;
      if (actionLink) await mailPasswordRecovery(email, actionLink);
      return NextResponse.json({ ok: true });
    }

    if (supabaseUrl) {
      const supabase = await serverSupabase();
      await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${siteOrigin}/auth/callback` });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
