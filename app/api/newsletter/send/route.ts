import type { NewsletterIssueItem } from "@/emails/NewsletterIssue";
import { emailReady, ownerEmail } from "@/lib/email";
import { BodyError, canonicalOrigin, readBody, reply, sameOriginRequest, text } from "@/lib/http";
import { mailNewsletterIssue } from "@/lib/mailers";
import { RpcError, dbReady, rpc } from "@/lib/supabase/rpc";
import { currentUser } from "@/lib/supabase/server";

// Owner-only newsletter broadcast. The caller must be signed in with a verified owner address (CONTACT_TO_EMAIL,
// else site.email), so there is no separate send key to leak or rotate.
//
// Recipients come from the `site_newsletter_recipients(p_secret)` RPC, which
// must return one row per confirmed subscriber: { email, token }. Create it
// in the Supabase dashboard SQL editor using the same p_secret convention as
// the other site_* functions, e.g.
//
//   create or replace function site_newsletter_recipients(p_secret text)
//   returns table (email text, token text)
//   language plpgsql security definer as $$
//   begin
//     -- same secret check as site_subscribe / site_newsletter_confirm
//     ...
//     -- adapt the table and columns to the newsletter schema:
//     return query select s.email, s.token from <newsletter_table> s
//       where s.status = 'confirmed';
//   end; $$;
//
// Until that RPC exists the route answers 503 and sends nothing.

type Recipient = { email: string; token: string };

const MAX_ITEMS = 12;
const MAX_BODY_BYTES = 128 * 1024;
const BATCH = 5;

const isUrl = (value: string) => /^https?:\/\//.test(value);

export type SendIssuePayload = { title: string; intro: string; items: NewsletterIssueItem[]; dryRun: boolean };

export function parseSendPayload(body: Record<string, unknown>): { ok: true; value: SendIssuePayload } | { ok: false; message: string } {
  const title = text(body.title, 120);
  const intro = text(body.intro, 500);
  const rawItems = Array.isArray(body.items) ? body.items : [];
  const items: NewsletterIssueItem[] = [];
  for (const raw of rawItems.slice(0, MAX_ITEMS)) {
    const item = (raw ?? {}) as Record<string, unknown>;
    const link = text(item.url, 500);
    const itemTitle = text(item.title, 140);
    const summary = text(item.summary, 500);
    if (!itemTitle || !summary || !isUrl(link)) {
      return { ok: false, message: "Each item needs a title, summary and http(s) URL." };
    }
    items.push({ title: itemTitle, summary: summary, url: link });
  }
  if (!title || !intro || !items.length) {
    return { ok: false, message: "Title, intro and at least one item are required." };
  }
  return { ok: true, value: { title, intro, items, dryRun: body.dryRun === true || body.dryRun === "true" } };
}

export async function POST(request: Request) {
  if (!sameOriginRequest(request)) return reply({ ok: false, message: "Cross-site request refused." }, 403);
  let body: Record<string, unknown>;
  try {
    body = await readBody(request, MAX_BODY_BYTES);
  } catch (error) {
    return reply({ ok: false, message: "Bad request." }, error instanceof BodyError ? error.status : 400);
  }
  const user = await currentUser();
  if (!user) return reply({ ok: false, message: "Sign in first." }, 401);
  // An owner address that was never verified must not reach the subscriber list.
  if (!user.email_confirmed_at || (user.email ?? "").toLowerCase() !== ownerEmail().toLowerCase()) {
    return reply({ ok: false, message: "Owner only." }, 403);
  }

  const parsed = parseSendPayload(body);
  if (!parsed.ok) return reply({ ok: false, message: parsed.message }, 422);
  const { title, intro, items, dryRun } = parsed.value;

  if (!dbReady()) return reply({ ok: false, message: "Newsletter store unavailable." }, 503);
  if (!dryRun && !emailReady()) return reply({ ok: false, message: "Email sender unavailable." }, 503);

  let recipients: Recipient[];
  try {
    recipients = await rpc<Recipient[]>("site_newsletter_recipients");
  } catch (error) {
    const code = error instanceof RpcError ? error.code : "";
    return reply({ ok: false, message: "Recipient list unavailable.", code: code || undefined }, 503);
  }
  if (!recipients.length) return reply({ ok: true, sent: 0, failed: 0, total: 0 });
  if (dryRun) return reply({ ok: true, dryRun: true, total: recipients.length });

  const base = canonicalOrigin();
  const failed: string[] = [];
  for (let i = 0; i < recipients.length; i += BATCH) {
    const jobs = recipients.slice(i, i + BATCH).map(async ({ email, token }) => {
      const sent = await mailNewsletterIssue(email, {
        title,
        intro,
        items,
        unsubscribeUrl: `${base}/newsletter/unsubscribe?token=${token}`,
      });
      if (!sent) failed.push(email);
    });
    await Promise.all(jobs);
  }
  return reply({
    ok: failed.length === 0,
    sent: recipients.length - failed.length,
    failed: failed.length,
    total: recipients.length,
    failedEmails: failed,
  });
}
