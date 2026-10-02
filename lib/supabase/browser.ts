import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/config";

export function browserSupabase() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
