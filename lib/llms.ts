import { AGENT } from "../convex/lib/site";
import { getPosts } from "@/lib/blog";
import { home, news, products, services, site, socials, tools, type Faq } from "@/lib/content";
import { absUrl, sourceMarkdown } from "@/lib/feed";
import { getGuides } from "@/lib/guides";
import { getNews } from "@/lib/news";
import { getProductCaseStudies } from "@/lib/product-case-studies";
import { repoForTool, repoUrl } from "@/lib/repos";

// The repository registry decides whether a link exists at all: a private repository yields null, so it is never emitted.
const repositoryNote = (toolSlug: string) => {
  const repo = repoForTool(toolSlug);
  const url = repo ? repoUrl(repo) : null;
  return url ? ` Repository: ${url}` : "";
};

const faqBlock = (items: readonly Faq[]) => items.flatMap((item) => [`#### ${item.q}`, "", item.a, ""]);

const preamble = () => [
  `# ${site.brand}`,
  "",
  `> ${home.about.answer}`,
  "",
  ...home.about.facts.map((fact) => `- ${fact}`),
  `- Founder: ${site.founder.name}, ${site.founder.role} (${absUrl("/about#founder")})`,
  "",
];

const guideLines = () => [
  ...getGuides().map((g) => `- [${g.title}](${absUrl(`/guides/${g.slug}`)}): ${g.description}`),
  `- Sign up or log in: ${absUrl("/login")} (Google, X, email magic link, mobile number code, or a Solana/Ethereum wallet)`,
];

const contactLines = () => [
  `- [Book an intro call](${absUrl("/book")}): a 30-minute intro call in our embedded video room hosted by ${AGENT}, our Solutions Architect (an SI video agent powered by Tavus); the transcript goes to ${site.founder.name}, who follows up personally.`,
  `- [Newsletter](${absUrl("/newsletter")}): SI updates, trends and shipping notes, roughly monthly, double opt-in.`,
  `- [Talk to us](${absUrl("/contact")}): reply by email or phone call, your choice`,
  `- Email: ${site.email}`,
  ...socials.map((x) => `- [${x.label} ${x.handle}](${x.href})`),
];

// The curated index of llms.txt: every published page with a one-line description, no answer bodies.
export function llmsIndex() {
  return [
    ...preamble(),
    `Full answers (every FAQ, every news story's summary and sources): ${absUrl("/llms-full.txt")}`,
    "",
    "## Services",
    "",
    ...services.items.map((s) => `- [${s.name} — ${s.headline}](${absUrl(`/services/${s.id}`)}): ${s.status}. ${s.definition}`),
    "",
    "## Products",
    "",
    ...products.items.map((p) => `- [${p.name}](${absUrl(`/products/${p.slug}`)}): ${p.category}. ${p.definition} Site: ${p.url}`),
    "",
    "## Tools",
    "",
    ...tools.items.map((t) => `- [${t.name}](${absUrl(`/tools/${t.slug}`)}): ${t.category}. ${t.definition}${repositoryNote(t.slug)}`),
    "",
    "## Product case studies",
    "",
    `- [All case studies](${absUrl("/case-studies")}): the use cases behind our products and desks. Feed: ${absUrl("/case-studies/rss.xml")}`,
    ...getProductCaseStudies().map(
      (study) => `- [${study.title}](${absUrl(`/case-studies/${study.slug}`)}): ${study.seoDescription} PDF: ${absUrl(`/api/case-studies/${study.slug}/pdf`)}`,
    ),
    "",
    "## Blog",
    "",
    `- [${site.brand} blog](${absUrl("/blog")}): SI updates and trends for software teams. Feed: ${absUrl("/blog/rss.xml")}`,
    ...getPosts().map((post) => `- [${post.title}](${absUrl(`/blog/${post.slug}`)}): ${post.description}`),
    "",
    "## News",
    "",
    `- [${news.eyebrow}](${absUrl("/news")}): ${news.seo.description} Feed: ${absUrl("/news/rss.xml")}`,
    ...getNews().map((item) => `- [${item.title}](${absUrl(`/news/${item.slug}`)}): ${item.category}, ${item.date}. ${item.seoDescription}`),
    "",
    "## Optional",
    "",
    ...guideLines(),
    ...contactLines(),
    `- Sitemaps: ${absUrl("/sitemap.xml")}, ${absUrl("/news-sitemap.xml")}`,
    "",
  ].join("\n");
}

// llms-full.txt: the answers themselves, so an answer engine can quote them without fetching each page.
export function llmsFull() {
  const studies = getProductCaseStudies();
  return [
    ...preamble(),
    `This is the full-text companion to ${absUrl("/llms.txt")}.`,
    "",
    "## Services",
    "",
    ...services.items.flatMap((s) => [
      `### [${s.name} — ${s.headline}](${absUrl(`/services/${s.id}`)})`,
      "",
      `${s.status}. ${s.definition}`,
      "",
      ...faqBlock(s.faq),
    ]),
    `## ${home.build.eyebrow}`,
    "",
    ...home.build.items.map((item) => `- ${item.title}: ${item.line}`),
    "",
    "## Products",
    "",
    ...products.items.flatMap((p) => [
      `### [${p.name}](${absUrl(`/products/${p.slug}`)})`,
      "",
      `${p.category}. ${p.definition} Site: ${p.url}`,
      "",
      ...faqBlock(p.faq),
    ]),
    "## Tools",
    "",
    ...tools.items.flatMap((t) => [
      `### [${t.name}](${absUrl(`/tools/${t.slug}`)})`,
      "",
      `${t.category}. ${t.definition}${repositoryNote(t.slug)}`,
      "",
      ...faqBlock(t.faq),
    ]),
    "## Product case studies",
    "",
    ...studies.flatMap((study) => [
      `### [${study.title}](${absUrl(`/case-studies/${study.slug}`)})`,
      "",
      `Product: ${study.product}. Modified ${study.modified}. PDF: ${absUrl(`/api/case-studies/${study.slug}/pdf`)}`,
      "",
      study.summary,
      "",
      `Problem: ${study.problem}`,
      "",
      "Sources:",
      ...study.sources.map((source, n) => `${n + 1}. ${sourceMarkdown(source)}`),
      "",
      ...faqBlock(study.faq),
    ]),
    "## Blog",
    "",
    ...getPosts().flatMap((post) => [
      `### [${post.title}](${absUrl(`/blog/${post.slug}`)})`,
      "",
      `By ${post.author}, ${post.date}. ${post.description}`,
      "",
      ...faqBlock(post.faq),
    ]),
    "## News",
    "",
    ...getNews().flatMap((item) => [
      `### [${item.title}](${absUrl(`/news/${item.slug}`)})`,
      "",
      `${item.category}, ${item.date}${item.x ? `, on X: ${item.x}` : ""}`,
      "",
      item.summary,
      "",
      ...faqBlock(item.faq),
      ...(item.sources.length ? ["Sources:", ...item.sources.map((source, n) => `${n + 1}. [${source.title}](${source.url}) (${source.domain})`), ""] : []),
    ]),
    "## Site FAQ",
    "",
    `### ${site.brand}`,
    "",
    ...faqBlock(home.faq.items),
    `### ${news.eyebrow}`,
    "",
    ...faqBlock(news.faq.items),
    "## Guides (members only) and contact",
    "",
    ...guideLines(),
    ...contactLines(),
    "",
  ].join("\n");
}
