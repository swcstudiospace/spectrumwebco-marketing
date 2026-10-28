import type { SupabaseClient, User } from "@supabase/supabase-js";
import { mailWelcome } from "@/lib/mailers";

export function displayName(user: User) {
  const meta = user.user_metadata ?? {};
  return (meta.full_name || meta.name || meta.user_name || meta.preferred_username || "") as string;
}

export function identityLabel(user: User) {
  if (user.email) return user.email;
  if (user.phone) return `+${user.phone.replace(/^\+/, "")}`;
  // X sets `sub` to a numeric id too, so an email-less X account is labelled by its handle before the wallet branch reads it.
  const meta = user.user_metadata ?? {};
  const handle = [meta.preferred_username, meta.user_name].map((value) => (typeof value === "string" ? value.trim().replace(/^@/, "") : "")).find(Boolean);
  if (handle) return `@${handle.slice(0, 40)}`;
  const wallet = (user.user_metadata?.custom_claims?.address || user.user_metadata?.sub || "") as string;
  if (wallet) return `${wallet.slice(0, 6)}…${wallet.slice(-4)}`;
  return "Member";
}

export async function ensureMember(supabase: SupabaseClient, user: User) {
  const { data } = await supabase.from("site_profiles").select("id").eq("id", user.id).maybeSingle();
  if (data) return false;
  const name = displayName(user);
  const { error } = await supabase.from("site_profiles").insert({ id: user.id, display_name: name || null });
  if (error) return false;
  if (user.email) {
    await mailWelcome(user.email, name || undefined);
  }
  return true;
}
