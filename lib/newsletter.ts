import { emailReady } from "@/lib/email";
import { mailNewsletterConfirm, mailNewsletterWelcome } from "@/lib/mailers";
import { rpc } from "@/lib/supabase/rpc";

type Subscription = { status: "pending" | "confirmed" | "unsubscribed" | "none" | "missing"; token?: string; email?: string };

export async function subscribe(email: string, source: string, base: string) {
  const row = await rpc<Subscription>("site_subscribe", { p_email: email, p_source: source });
  if (row.status === "confirmed") return "already" as const;
  if (!emailReady()) return "saved" as const;
  const sent = await mailNewsletterConfirm(email, `${base}/newsletter/confirm?token=${row.token}`);
  return sent ? ("pending" as const) : ("saved" as const);
}

export async function confirm(token: string, base: string) {
  const row = await rpc<Subscription>("site_newsletter_confirm", { p_token: token });
  if (row.status !== "confirmed" || !row.email) return false;
  // The subscription is confirmed by now. A failed welcome mail is logged, never reported as a failed confirmation.
  const welcomed = await mailNewsletterWelcome(row.email, `${base}/newsletter/unsubscribe?token=${row.token}`).catch(() => false);
  if (!welcomed) console.error("newsletter welcome failed", { hop: "newsletter-welcome" });
  return true;
}

export async function unsubscribe(token: string) {
  const row = await rpc<Subscription>("site_newsletter_unsubscribe", { p_token: token });
  return row.status === "unsubscribed";
}

export async function lookup(email: string) {
  return rpc<Subscription>("site_newsletter_lookup", { p_email: email });
}

export const isToken = (value: string | null): value is string => Boolean(value && /^[0-9a-f-]{36}$/i.test(value));
