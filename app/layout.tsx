import type { Metadata, Viewport } from "next";
import { Anybody, DM_Sans, Space_Mono } from "next/font/google";
import { ConvexClientProvider } from "@/components/ConvexProvider";
import { Hud } from "@/components/Hud";
import { JsonLd } from "@/components/JsonLd";
import { MotionRuntime } from "@/components/MotionRuntime";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Toast } from "@/components/Toast";
import { site } from "@/lib/content";
import { siteSchema } from "@/lib/schema";
import "./globals.css";
import "./cyber.css";
import "./members.css";

const anybody = Anybody({
  variable: "--font-anybody",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const dmSansItalic = DM_Sans({
  variable: "--font-dm-sans-italic",
  subsets: ["latin"],
  style: "italic",
  display: "swap",
  preload: false,
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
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
    <html lang="en-AU" className={`${anybody.variable} ${dmSans.variable} ${dmSansItalic.variable} ${spaceMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
      </head>
      <body>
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
          <SpeedInsights />
          <Toast />
        </ConvexClientProvider>
      </body>
    </html>
  );
}
