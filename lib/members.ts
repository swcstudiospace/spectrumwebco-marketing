import { z } from "zod";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { authLog } from "@/lib/auth/core/log";
import { mailWelcome } from "@/lib/mailers";

const NAME_MAX = 80;
const HANDLE_MAX = 40;
const CHAIN_NAMES: Record<string, string> = { ethereum: "Ethereum", solana: "Solana" };

export function displayName(user: User): string {
  const meta = user.user_metadata ?? {};
  const names: unknown[] = [meta.full_name, meta.name, meta.user_name, meta.preferred_username];
  return names.find((value): value is string => typeof value === "string" && value.length > 0) ?? "";
}

// Metadata is user-editable: it is cleaned before it is stored or mailed, and React escapes it on render.
function profileName(user: User): string {
  return displayName(user).replace(/\p{Cc}/gu, " ").trim().slice(0, NAME_MAX).trim();
}

function textOf(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// Wallet claims come from user-editable metadata: parsed once here, never trusted by shape.
const CustomClaims = z.object({ address: z.unknown().optional(), chain: z.unknown().optional() });

// GoTrue writes a wallet's `sub` and identity `provider_id` as `web3:<chain>:<address>`.
function parseWeb3(value: unknown): { chain: string; address: string } | null {
  const [scheme, chain, ...rest] = textOf(value).split(":");
  const address = rest.join(":");
  return scheme === "web3" && chain && address ? { chain, address } : null;
}

function walletOf(user: User): { chain: string; address: string } | null {
  const meta = user.user_metadata ?? {};
  const claims = CustomClaims.safeParse(meta.custom_claims).data;
  const claimed = textOf(claims?.address);
  if (claimed) return { chain: textOf(claims?.chain), address: claimed };
  const fromIdentity = (user.identities ?? []).map((identity) => parseWeb3(identity.identity_data?.provider_id) ?? parseWeb3(identity.id)).find(Boolean);
  return parseWeb3(meta.sub) ?? fromIdentity ?? null;
}

// Display only: `user_metadata` is user-editable, so nothing here may ever decide what a member is allowed to do.
export function identityLabel(user: User) {
  if (user.email) return user.email;
  if (user.phone) return `+${user.phone.replace(/^\+/, "")}`;
  // X sets `sub` to a numeric id too, so an email-less X account is labelled by its handle before the wallet branch reads it.
  const meta = user.user_metadata ?? {};
  const handle = [meta.preferred_username, meta.user_name].map((value) => (typeof value === "string" ? value.trim().replace(/^@/, "") : "")).find(Boolean);
  if (handle) return `@${handle.slice(0, HANDLE_MAX)}`;
  const wallet = walletOf(user);
  if (wallet) {
    const short = `${wallet.address.slice(0, 6)}…${wallet.address.slice(-4)}`;
    const chain = wallet.chain.toLowerCase();
    return chain ? `${CHAIN_NAMES[chain] ?? chain.charAt(0).toUpperCase() + chain.slice(1)} ${short}` : short;
  }
  return "Member";
}

// Never throws and never blocks a sign-in. True only for the call that created the row, so two concurrent callbacks
// give one profile and one welcome mail.
export async function ensureMember(supabase: SupabaseClient, user: User, mail: (to: string, name?: string) => Promise<boolean> = mailWelcome): Promise<boolean> {
  const miss = (code?: string) => {
    authLog({ event: "callback", outcome: "failure", note: `profile ${code ?? "error"}` });
    return false;
  };
  try {
    const existing = await supabase.from("site_profiles").select("id").eq("id", user.id).maybeSingle();
    if (existing.error) return miss(existing.error.code);
    if (existing.data) return false;
    const name = profileName(user);
    // ON CONFLICT DO NOTHING: PostgREST answers only with the rows it inserted, and a plain updating upsert would overwrite an edited name.
    const inserted = await supabase.from("site_profiles").upsert({ id: user.id, display_name: name || null }, { onConflict: "id", ignoreDuplicates: true }).select("id");
    if (inserted.error) return miss(inserted.error.code);
    const created = Array.isArray(inserted.data) && inserted.data.length > 0;
    if (created && user.email) {
      const email = user.email;
      // A failed welcome mail never fails the sign-in, but it is logged so the gap is visible.
      const welcomed = await Promise.resolve().then(() => mail(email, name || undefined)).catch(() => false);
      if (!welcomed) authLog({ event: "callback", outcome: "failure", note: "welcome mail" });
    }
    return created;
  } catch {
    return miss();
  }
}
