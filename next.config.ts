import type { NextConfig } from "next";
import { CSP_REPORT_GROUP, CSP_REPORT_PATH, ENFORCED_CSP, reportOnlyCsp } from "./lib/csp";

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  // Always defined, blank when unset: an undefined NEXT_PUBLIC_ variable is not a build-time constant, so the Reown
  // import in lib/auth/wallet/relay.ts could not be dropped from the build (docs/auth/wallets.md, "Build gate").
  env: { NEXT_PUBLIC_REOWN_PROJECT_ID: (process.env.NEXT_PUBLIC_REOWN_PROJECT_ID ?? "").trim() },
  allowedDevOrigins: ["127.0.0.1"],
  experimental: {
    inlineCss: true,
    optimizePackageImports: ["animejs", "three"],
    // next dev / next build remind about Next.js security advisories; `next upgrade --agent` applies this policy.
    agentUpgrade: "security",
    // CI caps the build workers with NEXT_BUILD_CPUS. Unset (Vercel, local), Next.js picks its default.
    ...(process.env.NEXT_BUILD_CPUS ? { cpus: Number(process.env.NEXT_BUILD_CPUS) } : {}),
  },
  outputFileTracingIncludes: {
    "/**": ["./assets/fonts/**"],
    "/ming/**": ["./docs/ming/**"],
  },
  // The tools were renamed to Swarm and Substrate; the old URLs (each page and its subpaths, the OG image
  // included) stay alive as permanent redirects so shared links and search results keep landing. Mailed
  // decks and the PAL knowledge base still carry the old Ming deck and mock-meeting file names.
  async redirects() {
    return [
      // The page and its subpaths are separate rules: an empty :path* leaves a trailing slash and costs a second hop.
      { source: "/tools/agent-:tool(swarm|substrate)", destination: "/tools/:tool", permanent: true },
      { source: "/tools/agent-:tool(swarm|substrate)/:path+", destination: "/tools/:tool/:path+", permanent: true },
      { source: "/ming/presentations/agent-:plan(swarm|substrate).pdf", destination: "/ming/presentations/:plan.pdf", permanent: true },
      { source: "/ming/kb/:n(33|34)-mock-meeting-agent-:plan(swarm|substrate).md", destination: "/ming/kb/:n-mock-meeting-:plan.md", permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: "/apple-touch-icon.png", destination: "/apple-icon.png" },
      { source: "/apple-touch-icon-precomposed.png", destination: "/apple-icon.png" },
      // Markdown twins of articles for answer engines; the handler lives under app/md because a route.ts cannot share a segment with page.tsx.
      { source: "/:collection(news|blog|case-studies)/:slug.md", destination: "/md/:collection/:slug" },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // HSTS: this site is served over HTTPS only. Camera and microphone stay with this origin for the Tavus room; other powerful features are off.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(), payment=(), usb=()" },
          // lib/csp.ts: the enforced part only closes object/base vectors; the full allow-list is report-only until a nonce or hash strategy exists.
          { key: "Content-Security-Policy", value: ENFORCED_CSP },
          // Read during `next build`, the same pass that inlines NEXT_PUBLIC_ values into the client bundle, so the
          // allow-list names exactly the Convex and Supabase origins the client can reach: an origin unset here is one
          // the client has no URL for and never connects to. lib/csp.test.ts checks this wiring.
          {
            key: "Content-Security-Policy-Report-Only",
            value: reportOnlyCsp({ convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL, supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL }),
          },
          // Names the report-to group of the report-only policy; app/api/csp-report/route.ts collects the reports.
          { key: "Reporting-Endpoints", value: `${CSP_REPORT_GROUP}="${CSP_REPORT_PATH}"` },
        ],
      },
    ];
  },
};

export default nextConfig;
