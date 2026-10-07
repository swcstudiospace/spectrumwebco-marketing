// Gmail I/O for swc-site: poll ove@spectrumweb.co inbox, send replies via Resend.
// Auth reuses the Google OAuth refresh-token flow from the Google OAuth env vars (same env vars,
// separate token cache). No new dependencies — plain fetch against the Gmail REST API.

import { site } from "@/lib/content";
import { emailReady, ownerEmail } from "@/lib/email";

type Token = { value: string; expires: number };

let cached: Token | null = null;

export const gmailReady = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REFRESH_TOKEN);

async function accessToken() {
  if (cached && cached.expires > Date.now() + 60_000) return cached.value;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN ?? "",
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new Error("gmail_token");
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cached = { value: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return cached.value;
}

async function gmail<T>(path: string, init: RequestInit = {}) {
  const token = await accessToken();
  const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...(init.headers ?? {}) },
  });
  if (!res.ok) throw new Error(`gmail_${res.status}`);
  return (await res.json()) as T;
}

export type GmailRef = { id: string; threadId: string };

export async function listUnread(input: { query?: string; max?: number } = {}): Promise<GmailRef[]> {
  const q = input.query ?? "is:unread in:inbox";
  const params = new URLSearchParams({ q, maxResults: String(input.max ?? 25) });
  const data = await gmail<{ messages?: GmailRef[] }>(`/messages?${params}`);
  return data.messages ?? [];
}

export type GmailMessage = {
  messageId: string;
  threadId: string;
  from: string;
  subject: string;
  snippet: string;
  receivedAt: string;
  rfcMessageId: string;
  references: string;
};

type MessageFull = {
  id: string;
  threadId: string;
  snippet: string;
  internalDate: string;
  payload?: { headers?: { name: string; value: string }[] };
};

export async function getMessage(id: string): Promise<GmailMessage> {
  const data = await gmail<MessageFull>(
    `/messages/${encodeURIComponent(id)}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date&metadataHeaders=Message-ID&metadataHeaders=References`,
  );
  const byName: Record<string, string> = {};
  for (const h of data.payload?.headers ?? []) byName[h.name.toLowerCase()] = h.value;
  const receivedAt = Number.isFinite(Number(data.internalDate))
    ? new Date(Number(data.internalDate)).toISOString()
    : new Date().toISOString();
  return {
    messageId: data.id,
    threadId: data.threadId,
    from: byName["from"] ?? "",
    subject: byName["subject"] ?? "",
    snippet: data.snippet ?? "",
    receivedAt,
    rfcMessageId: byName["message-id"] ?? "",
    references: byName["references"] ?? "",
  };
}

export async function sendReply(input: { to: string; subject: string; html: string; inReplyTo?: string; references?: string }) {
  // Same Resend transport conventions as lib/email.ts (endpoint, bearer, from
  // fallback) but with a caller-rendered html body so replies don't need a
  // react-email component; threading is preserved via headers.
  if (!emailReady()) return false;
  const key = process.env.RESEND_API_KEY ?? "";
  const from = process.env.EMAIL_FROM || `${site.brand} <${site.email}>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        reply_to: ownerEmail(),
        headers: input.inReplyTo
          ? { "In-Reply-To": input.inReplyTo, References: [input.references, input.inReplyTo].filter(Boolean).join(" ") }
          : undefined,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
