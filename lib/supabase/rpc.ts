import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseReady, supabaseUrl } from "@/lib/supabase/config";

let client: SupabaseClient | null = null;

function db() {
  if (!supabaseReady) return null;
  if (!client) client = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export class RpcError extends Error {
  code: string;
  constructor(message: string, code = "") {
    super(message);
    this.code = code;
  }
}

export const dbReady = () => Boolean(supabaseReady && process.env.SITE_SERVER_SECRET);

export async function rpc<T>(fn: string, args: Record<string, unknown> = {}) {
  const c = db();
  const secret = process.env.SITE_SERVER_SECRET;
  if (!c || !secret) throw new RpcError("db_unavailable", "db_unavailable");
  const { data, error } = await c.rpc(fn, { p_secret: secret, ...args });
  if (error) throw new RpcError(error.message, error.code);
  return data as T;
}

export async function rpcPublic<T>(fn: string, args: Record<string, unknown> = {}) {
  const c = db();
  if (!c) throw new RpcError("db_unavailable", "db_unavailable");
  const { data, error } = await c.rpc(fn, args);
  if (error) throw new RpcError(error.message, error.code);
  return data as T;
}
