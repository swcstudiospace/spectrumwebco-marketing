import type { SupabaseClient } from "@supabase/supabase-js";

let loading: Promise<SupabaseClient> | null = null;

// The Supabase client is about half of what /login would otherwise download as script, and nothing on the page
// needs it until a form is submitted. A failed chunk fetch is not cached, so the next attempt retries.
export function loadBrowserSupabase(): Promise<SupabaseClient> {
  loading ??= import("@/lib/supabase/browser").then(
    (module) => module.browserSupabase(),
    (error: unknown) => {
      loading = null;
      throw error;
    },
  );
  return loading;
}

// Fetches the chunk without constructing a client (a client reads the URL and storage), so a panel that has just
// opened can have the code ready by the time its form is submitted.
export function preloadBrowserSupabase(): void {
  import("@/lib/supabase/browser").catch(() => undefined);
}
