import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { loginEntry } from "./config/login-entry";
import { entryRedirect } from "./lib/login-entry";

export async function proxy(request: NextRequest) {
  const canonical = entryRedirect({ method: request.method, url: request.url }, loginEntry);
  if (canonical) return NextResponse.redirect(canonical.location, canonical.status);
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        // A refresh writes a session cookie, so the response must not be cached (see @supabase/ssr SetAllCookies).
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/account/:path*", "/guides/:path*", "/login", "/auth/:path*", "/api/account/:path*"],
};
