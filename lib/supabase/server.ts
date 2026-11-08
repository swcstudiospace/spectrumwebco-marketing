import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseKey, supabaseReady, supabaseUrl } from "@/lib/supabase/config";

// A Route Handler cannot set response headers through cookies(), so a caller that answers with a redirect passes
// a sink: the no-store headers @supabase/ssr hands over with every cookie write are copied onto it, and the caller
// applies them to its response so a CDN never caches a response that carries a session or verifier cookie.
export async function serverSupabase(responseHeaders?: Headers) {
  const store = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list, headers) => {
        if (responseHeaders) for (const [name, value] of Object.entries(headers)) responseHeaders.set(name, value);
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch (err) {
          // A Server Component cannot write cookies, so a refusal is expected there. Only the error name is logged.
          console.warn("supabase cookie write refused", { hop: "supabase-cookie", error: err instanceof Error ? err.name : "unknown" });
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
