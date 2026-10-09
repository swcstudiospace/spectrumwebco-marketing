import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/aimee/", "/api/", "/account", "/auth/", "/meetings/", "/newsletter/confirm", "/newsletter/unsubscribe"] }],
    sitemap: [new URL("/sitemap.xml", site.url).toString(), new URL("/news-sitemap.xml", site.url).toString()],
  };
}
