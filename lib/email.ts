import { render } from "@react-email/components";
import type { ReactElement } from "react";
import { site } from "@/lib/content";

type Mail = {
  to: string | string[];
  subject: string;
  react: ReactElement;
  replyTo?: string;
  bcc?: string[];
  headers?: Record<string, string>;
  attachments?: { filename: string; content: string }[];
  idempotencyKey?: string;
};

export const ownerEmail = () => process.env.CONTACT_TO_EMAIL?.trim() || site.email;
export const emailReady = () => Boolean(process.env.RESEND_API_KEY);

export async function sendEmail({ to, subject, react, replyTo, bcc, headers, attachments, idempotencyKey }: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const from = process.env.EMAIL_FROM || `${site.brand} <${site.email}>`;
  try {
    const [html, text] = await Promise.all([render(react), render(react, { plainText: true })]);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(idempotencyKey !== undefined ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
        text,
        reply_to: replyTo ?? ownerEmail(),
        ...(bcc?.length ? { bcc } : {}),
        headers,
        ...(attachments?.length
          ? { attachments: attachments.map((a) => ({ filename: a.filename, content: Buffer.from(a.content, "latin1").toString("base64") })) }
          : {}),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
