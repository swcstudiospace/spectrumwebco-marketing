import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/config";

export function browserSupabase(): SupabaseClient {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
