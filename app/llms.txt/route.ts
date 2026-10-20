import { getPosts } from "@/lib/blog";
import { home, news, products, services, site, socials, tools } from "@/lib/content";
import { getGuides } from "@/lib/guides";
import { getNews } from "@/lib/news";
import { getProductCaseStudies } from "@/lib/product-case-studies";

export const dynamic = "force-static";

const abs = (path: string) => new URL(path, site.url).toString();

export function GET() {
  const lines = [
    `# ${site.brand}`,
    "",
    `> ${home.about.answer}`,
    "",
    ...home.about.facts.map((fact) => `- ${fact}`),
    `- Founder: ${site.founder.name}, ${site.founder.role} (${abs("/about#founder")})`,
    "",
    "## Services",
    "",
    ...services.items.map((s) => `- [${s.name} — ${s.headline}](${abs(`/services/${s.id}`)}): ${s.status}. ${s.definition}`),
    "",
    `## ${home.build.eyebrow}`,
    "",
    ...home.build.items.map((item) => `- ${item.title}: ${item.line}`),
    "",
    "## Products",
    "",
    ...products.items.map((p) => `- [${p.name}](${abs(`/products/${p.slug}`)}) (${p.url}): ${p.category}. ${p.definition}`),
    "",
    "## Tools",
    "",
    ...tools.items.map((t) => `- [${t.name}](${abs(`/tools/${t.slug}`)})${t.repo ? ` (${t.repo})` : ""}: ${t.category}. ${t.definition}`),
    "",
    "## Product case studies",
    "",
    ...getProductCaseStudies().flatMap((study) => [
      `- [${study.title}](${abs(`/case-studies/${study.slug}`)}): ${study.summary} PDF: ${abs(`/api/case-studies/${study.slug}/pdf`)}`,
      ...(study.faq.length
        ? [`### ${study.title} FAQ`, "", ...study.faq.flatMap((item) => [`#### ${item.q}`, "", item.a, ""])]
        : []),
    ]),
    "",
    "## Blog",
    "",
    ...getPosts().map((post) => `- [${post.title}](${abs(`/blog/${post.slug}`)}): ${post.description}`),
    "",
    "## News",
    "",
    `- [${news.eyebrow}](${abs("/news")}): ${news.seo.description} RSS: ${abs("/news/rss.xml")}`,
    ...getNews().map((item) => `- [${item.title}](${abs(`/news/${item.slug}`)}) (${item.category}, ${item.date})${item.summary ? `: ${item.summary}` : ""}${item.x ? ` — on X: ${item.x}` : ""}`),
    "",
    "## Guides (members only)",
    "",
    ...getGuides().map((g) => `- [${g.title}](${abs(`/guides/${g.slug}`)}): ${g.description}`),
    `- Sign up or log in: ${abs("/login")} (Google, X, email magic link, mobile number code, or a Solana/Ethereum wallet)`,
    "",
    "## Book a meeting",
    "",
    `- [Book an intro call](${abs("/book")}): a 30-minute intro call in our embedded video room hosted by an SI video agent (powered by Tavus); the transcript goes to ${site.founder.name}, who follows up personally.`,
    `- [Newsletter](${abs("/newsletter")}): SI updates, trends and shipping notes, roughly monthly, double opt-in.`,
    "",
    "## FAQ",
    "",
    ...home.faq.items.flatMap((item) => [`### ${item.q}`, "", item.a, ""]),
    ...[...services.items, ...products.items, ...tools.items].flatMap((x) => [`## ${x.name} FAQ`, "", ...x.faq.flatMap((item) => [`### ${item.q}`, "", item.a, ""])]),
    `## ${news.eyebrow} FAQ`,
    "",
    ...news.faq.items.flatMap((item) => [`### ${item.q}`, "", item.a, ""]),
    ...getPosts()
      .filter((post) => post.faq.length)
      .flatMap((post) => [`## ${post.title} FAQ`, "", `Source: ${abs(`/blog/${post.slug}`)}`, "", ...post.faq.flatMap((item) => [`### ${item.q}`, "", item.a, ""])]),
    "## Contact",
    "",
    `- [Talk to us](${abs("/contact")}) — reply by email or phone call, your choice`,
    `- Email: ${site.email}`,
    ...socials.map((x) => `- [${x.label} ${x.handle}](${x.href})`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
