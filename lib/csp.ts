// Content-Security-Policy for every page, built from the public service origins the site actually talks to.
//
// Two headers come out of this (next.config.ts):
// - ENFORCED_CSP: only directives that cannot break a page. The site has no <object>/<embed> and no <base>.
// - REPORT_ONLY_CSP: the full allow-list, reported by the browser but not enforced. A per-request nonce would force
//   every page to render dynamically, so scripts and styles keep 'unsafe-inline' (Next.js bootstrap scripts, the
//   motion flag in app/layout.tsx, JSON-LD, and inlineCss) until a nonce or hash strategy is chosen. What the policy
//   already pins down is where scripts load from, where the page can connect, and what can be framed. Violations
//   go to CSP_REPORT_PATH (app/api/csp-report/route.ts): report-to for browsers with the Reporting API (the
//   endpoint is named by the Reporting-Endpoints header in next.config.ts), report-uri for the rest.
//
// Origins, by evidence in the repo: Tavus room = tavus.daily.co and the Daily SDK's *.daily.co hosts
// (components/draft), Cloudflare Turnstile (components/auth/phone/TurnstileWidget.tsx), Reown / WalletConnect relay
// (lib/auth/wallet/relay.ts, wss://relay.walletconnect.org), Supabase auth (NEXT_PUBLIC_SUPABASE_URL), Convex
// (NEXT_PUBLIC_CONVEX_URL, https and wss), Vercel Analytics and Speed Insights (components/Telemetry.tsx).

export const ENFORCED_CSP = "object-src 'none'; base-uri 'self'";

export const CSP_REPORT_PATH = "/api/csp-report";
export const CSP_REPORT_GROUP = "csp-endpoint";

type CspEnv = { convexUrl?: string; supabaseUrl?: string };

function originOf(value: string | undefined): string | null {
  const raw = value?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}

const wss = (origin: string) => origin.replace(/^https:/, "wss:");

export function reportOnlyCsp({ convexUrl, supabaseUrl }: CspEnv = {}): string {
  const convex = originOf(convexUrl);
  const supabase = originOf(supabaseUrl);
  const connect = [
    "'self'",
    ...(convex ? [convex, wss(convex)] : []),
    ...(supabase ? [supabase, wss(supabase)] : []),
    "https://*.daily.co",
    "wss://*.daily.co",
    "https://*.walletconnect.org",
    "wss://*.walletconnect.org",
    "https://*.walletconnect.com",
    "https://*.reown.com",
    "https://api.web3modal.org",
    "https://vitals.vercel-insights.com",
  ];
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", "https://challenges.cloudflare.com", "https://va.vercel-scripts.com"],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", "https:"],
    "font-src": ["'self'", "data:"],
    "media-src": ["'self'", "blob:", "https:"],
    "connect-src": connect,
    "frame-src": ["'self'", "https://tavus.daily.co", "https://*.daily.co", "https://challenges.cloudflare.com", "https://*.walletconnect.org"],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'self'"],
    "report-uri": [CSP_REPORT_PATH],
    "report-to": [CSP_REPORT_GROUP],
  };
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}
