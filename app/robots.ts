import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

const DISALLOW = ["/ming/", "/api/", "/account", "/auth/", "/meetings/", "/meeting/", "/newsletter/confirm", "/newsletter/unsubscribe"];

// Answer-engine crawlers fetch pages to answer a user's question. Training crawlers (GPTBot, ClaudeBot,
// Google-Extended, CCBot) are deliberately not listed: whether to allow them is an owner decision.
const ANSWER_ENGINE_AGENTS = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Claude-SearchBot", "Claude-User"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOW },
      ...ANSWER_ENGINE_AGENTS.map((userAgent) => ({ userAgent, allow: "/", disallow: DISALLOW })),
    ],
    sitemap: [new URL("/sitemap.xml", site.url).toString(), new URL("/news-sitemap.xml", site.url).toString()],
  };
}
