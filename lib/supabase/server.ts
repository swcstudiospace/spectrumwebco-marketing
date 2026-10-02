import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseKey, supabaseReady, supabaseUrl } from "@/lib/supabase/config";

export async function serverSupabase() {
  const store = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          return;
        }
      },
    },
  });
}

export async function currentUser() {
  if (!supabaseReady) return null;
  const supabase = await serverSupabase();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}
