import type { StageLabel } from "@/components/EngineStage";
import { news } from "@/lib/content";
import { NEWS_CATEGORIES, type NewsCategory, type NewsItem } from "@/lib/news";

export const NEWS_DESKS = { SI: "ai", Tech: "tech", Web3: "web3" } as const satisfies Record<NewsCategory, string>;

export type NewsDeskKey = (typeof NEWS_DESKS)[NewsCategory];

export function deskKey(category: unknown): NewsDeskKey | null {
  if (typeof category !== "string") return null;
  const raw = category.trim().toLowerCase();
  const normalized = raw === "ai" ? "si" : raw;
  const match = NEWS_CATEGORIES.find((c) => c.toLowerCase() === normalized);
  return match ? NEWS_DESKS[match] : null;
}

export function deskScene(base: "hero" | "latest", category: unknown): string {
  const key = deskKey(category);
  return key ? `${base}.${key}` : base;
}

// Section labels sit on the stack beside the reading column; at 1024px a
// full 72-character label reaches into the copy.
export const SECTION_LABEL_MAX = 48;

export function clampLabel(text: string, max = 72): string {
  const clean = text.replace(/\s+/g, " ").trim();
  const points = Array.from(clean);
  if (points.length <= max) return clean;
  const cut = points.slice(0, Math.max(0, max - 1));
  const space = cut.lastIndexOf(" ");
  const head = (space > 0 ? cut.slice(0, space) : cut).join("").replace(/[\s,;:.\-–—]+$/, "");
  return `${head}…`;
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function deskCounts(items: readonly NewsItem[]): Record<NewsDeskKey, number> {
  const counts: Record<NewsDeskKey, number> = { ai: 0, tech: 0, web3: 0 };
  for (const item of items) counts[NEWS_DESKS[item.category]] += 1;
  return counts;
}

export function newsIndexLabels(input: {
  lead: NewsItem | null;
  moreCount: number;
  items: readonly NewsItem[];
  handle: string;
}): StageLabel[] {
  const counts = deskCounts(input.items);
  return [
    { key: "board", text: input.lead ? clampLabel(input.lead.title) : news.stage.board },
    { key: "uplink", text: input.handle },
    {
      key: "ticker",
      text: input.moreCount > 0 ? `${input.moreCount} ${news.stage.more} ${input.moreCount === 1 ? news.stage.story : news.stage.stories}` : news.archive,
    },
    ...NEWS_CATEGORIES.map((category) => {
      const key = NEWS_DESKS[category];
      return { key, text: `${category} ${news.stage.desk} · ${counts[key]}` };
    }),
  ];
}

export function newsArticleLabels(input: {
  item: NewsItem;
  sectionCount: number;
  heroCredit: string | null;
  postHandle: string | null;
  siteHandle: string;
}): StageLabel[] {
  const { item } = input;
  return [
    { key: "masthead", text: `${item.category} ${news.stage.desk}` },
    ...item.sections.slice(0, Math.max(0, input.sectionCount)).map((section, k) => ({ key: `sec-${k}`, text: clampLabel(section.title, SECTION_LABEL_MAX) })),
    { key: "photo", text: clampLabel(input.heroCredit ? `${news.article.credit} · ${input.heroCredit}` : news.article.photo) },
    { key: "post", text: input.postHandle ? `@${input.postHandle}` : input.siteHandle },
    { key: "sources", text: count(item.sources.length, news.stage.source, news.stage.sources) },
    { key: "faq", text: news.article.faq },
  ];
}
