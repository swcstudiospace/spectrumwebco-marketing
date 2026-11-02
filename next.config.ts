import type { NextConfig } from "next";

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
    // CI caps build workers (NEXT_BUILD_CPUS): the shared runner sees every host CPU but has a
    // per-user process/thread limit. Unset (Vercel, local), Next.js picks its default.
    ...(process.env.NEXT_BUILD_CPUS ? { cpus: Number(process.env.NEXT_BUILD_CPUS) } : {}),
  },
  outputFileTracingIncludes: {
    "/**": ["./assets/fonts/**"],
    "/ming/**": ["./docs/ming/**"],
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
        ],
      },
    ];
  },
};

export default nextConfig;
