import type { Metadata, Viewport } from "next";
import { ToastLazy } from "@/components/ToastLazy";
import { Anybody } from "next/font/google";
import { QueryProvider } from "@/components/QueryProvider";
import { ConvexClientProvider } from "@/components/ConvexProvider";
import { Hud } from "@/components/Hud";
import { JsonLd } from "@/components/JsonLd";
import { MotionRuntime } from "@/components/MotionRuntime";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Telemetry } from "@/components/Telemetry";
import { site } from "@/lib/content";
import { siteSchema } from "@/lib/schema";
import { ROBOTS } from "@/lib/seo";
import "./globals.css";
import "./cyber.css";
import "./members.css";

const anybody = Anybody({
  variable: "--font-anybody",
  subsets: ["latin"],
  display: "swap",
});

const verification = {
  google: process.env.GOOGLE_SITE_VERIFICATION,
  other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.meta.title,
    template: `%s — ${site.brand}`,
  },
  description: site.meta.description,
  applicationName: site.brand,
  authors: [{ name: site.founder.name, url: "/about#founder" }],
  creator: site.brand,
  publisher: site.brand,
  category: "technology",
  robots: ROBOTS,
  formatDetection: { telephone: false, address: false, email: false },
  verification,
  openGraph: {
    type: "website",
    locale: "en_AU",
    siteName: site.brand,
    title: site.meta.title,
    description: site.meta.description,
  },
  twitter: {
    card: "summary_large_image",
    site: site.social.x.handle,
    creator: site.social.x.handle,
    title: site.meta.title,
    description: site.meta.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

const motionFlag = `try{if("scrollRestoration" in history){history.scrollRestoration="manual"}if(!location.hash){scrollTo(0,0)}if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("motion")}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={anybody.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
        <noscript>
          <style>{".veil{display:none}"}</style>
        </noscript>
      </head>
      <body suppressHydrationWarning>
        <QueryProvider>
          <ConvexClientProvider>
            <JsonLd data={siteSchema()} />
            <a className="skip-link" href="#main">
              Skip to content
            </a>
            <SiteHeader />
            {children}
            <SiteFooter />
            <Hud />
            <div className="veil" data-veil aria-hidden="true" />
            <MotionRuntime />
            <Telemetry />
            <ToastLazy />
          </ConvexClientProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
