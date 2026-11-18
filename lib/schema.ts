import type { Post } from "@/lib/blog";
import { blog, caseStudiesCopy, home, news, products, services, site, socials, tools, type Faq, type Product, type Service, type Tool } from "@/lib/content";
import { findToolMentions, toolPath, type ArticleText } from "@/lib/entities";
import { repoById, repoUrl } from "@/lib/repos";
import type { NewsImage, NewsItem } from "@/lib/news";
import type { ProductCaseStudy } from "@/lib/product-case-studies";
import { articleTrail, CASE_STUDY_SECTION, caseStudyStamp, HOME, postSection, sectionTrail, type Crumb } from "@/lib/seo";
import { xImage } from "@/lib/x-post";
import { must } from "@/lib/must";

const abs = (path: string) => new URL(path, site.url).toString();

export const LANGUAGE = "en-AU";
export const ORG_ID = abs("/#organization");
export const SITE_ID = abs("/#website");
export const FOUNDER_ID = abs("/about#founder");
const BLOG_ID = abs("/blog#blog");
const AU = { "@type": "Country", name: "Australia" };

type PageType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "ItemPage" | "FAQPage";

const founder = {
  "@type": "Person",
  "@id": FOUNDER_ID,
  name: site.founder.name,
  jobTitle: site.founder.role,
  url: FOUNDER_ID,
  worksFor: { "@id": ORG_ID },
};

export function siteSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: site.brand,
        alternateName: "Spectrum Web Collective",
        url: abs("/"),
        logo: { "@type": "ImageObject", "@id": abs("/#logo"), url: abs("/logo-512.png"), width: 512, height: 512, caption: site.brand },
        image: { "@id": abs("/#logo") },
        slogan: site.tagline,
        description: home.about.answer,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Sydney",
          addressRegion: "NSW",
          addressCountry: "AU",
        },
        areaServed: AU,
        knowsAbout: [
          "Software engineering",
          "Artificial intelligence",
          "SI agents",
          "Agentic workflows",
          "Web3",
          "Solana",
          "Next.js",
          "three.js",
          "Technical recruiting",
        ],
        email: site.email,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "sales",
          email: site.email,
          url: abs("/contact"),
          areaServed: "AU",
          availableLanguage: ["en"],
        },
        founder: { "@id": FOUNDER_ID },
        sameAs: socials.map((s) => s.href),
        makesOffer: services.items.map((s) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            "@id": abs(`/services/${s.id}#service`),
            name: s.name,
            serviceType: s.headline,
            url: abs(`/services/${s.id}`),
          },
        })),
      },
      founder,
      {
        "@type": "WebSite",
        "@id": SITE_ID,
        url: abs("/"),
        name: site.brand,
        alternateName: "Spectrum Web Collective",
        description: site.meta.description,
        inLanguage: LANGUAGE,
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

function crumbs(items: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${abs(must(items[items.length - 1], "breadcrumb item").path)}#breadcrumb`,
    itemListElement: [HOME, ...items].map((c, n) => ({
      "@type": "ListItem",
      position: n + 1,
      name: c.name,
      item: abs(c.path),
    })),
  };
}

function webPage(type: PageType, path: string, name: string, description: string, extra: Record<string, unknown> = {}) {
  return {
    "@type": type,
    "@id": `${abs(path)}#webpage`,
    url: abs(path),
    name,
    description,
    inLanguage: LANGUAGE,
    isPartOf: { "@id": SITE_ID },
    ...extra,
  };
}

function faqNode(path: string, items: Faq[]) {
  return {
    "@type": "FAQPage",
    "@id": `${abs(path)}#faq`,
    url: abs(path),
    inLanguage: LANGUAGE,
    isPartOf: { "@id": SITE_ID },
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });

export function pageSchema(opts: { type?: PageType; path: string; name: string; description: string; trail: Crumb[]; extra?: Record<string, unknown> }) {
  const page = webPage(opts.type ?? "WebPage", opts.path, opts.name, opts.description, {
    breadcrumb: { "@id": `${abs(opts.path)}#breadcrumb` },
    ...opts.extra,
  });
  return graph(page, crumbs(opts.trail));
}

export function homeSchema() {
  return graph(
    webPage("WebPage", "/", site.meta.title, site.meta.description, { about: { "@id": ORG_ID } }),
    faqNode("/", home.faq.items),
    {
      "@type": "ItemList",
      "@id": abs("/#products"),
      name: `Products built by ${site.brand}`,
      itemListElement: products.items.map((p, n) => ({
        "@type": "ListItem",
        position: n + 1,
        name: p.name,
        url: abs(`/products/${p.slug}`),
      })),
    },
    {
      "@type": "ItemList",
      "@id": abs("/#tools"),
      name: `Tools built by ${site.brand}`,
      itemListElement: tools.items.map((t, n) => ({ "@type": "ListItem", position: n + 1, name: t.name, url: abs(`/tools/${t.slug}`) })),
    },
  );
}

export function servicesSchema() {
  const path = "/services";
  return graph(
    webPage("CollectionPage", path, services.seo.title, services.seo.description, {
      breadcrumb: { "@id": `${abs(path)}#breadcrumb` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: services.items.map((s, n) => ({ "@type": "ListItem", position: n + 1, name: s.name, url: abs(`/services/${s.id}`) })),
      },
    }),
    crumbs([{ name: "Services", path }]),
  );
}

export function serviceSchema(service: Service) {
  const path = `/services/${service.id}`;
  return graph(
    webPage("WebPage", path, service.seo.title, service.seo.description, {
      breadcrumb: { "@id": `${abs(path)}#breadcrumb` },
      mainEntity: { "@id": `${abs(path)}#service` },
    }),
    {
      "@type": "Service",
      "@id": `${abs(path)}#service`,
      name: service.name,
      alternateName: service.headline,
      serviceType: service.headline,
      category: service.category,
      description: service.definition,
      url: abs(path),
      image: { "@type": "ImageObject", url: `${abs(path)}/opengraph-image`, width: 1200, height: 630 },
      provider: { "@id": ORG_ID },
      areaServed: AU,
      audience: { "@type": "BusinessAudience", audienceType: service.audience },
    },
    faqNode(path, service.faq),
    crumbs([
      { name: "Services", path: "/services" },
      { name: service.name, path },
    ]),
  );
}

export function productsSchema() {
  const path = "/products";
  return graph(
    webPage("CollectionPage", path, products.seo.title, products.seo.description, {
      breadcrumb: { "@id": `${abs(path)}#breadcrumb` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: products.items.map((p, n) => ({ "@type": "ListItem", position: n + 1, name: p.name, url: abs(`/products/${p.slug}`) })),
      },
    }),
    crumbs([{ name: "Products", path }]),
  );
}

export function productSchema(product: Product) {
  const path = `/products/${product.slug}`;
  return graph(
    webPage("ItemPage", path, product.seo.title, product.seo.description, {
      breadcrumb: { "@id": `${abs(path)}#breadcrumb` },
      mainEntity: { "@id": `${abs(path)}#app` },
    }),
    {
      "@type": "SoftwareApplication",
      "@id": `${abs(path)}#app`,
      name: product.name,
      url: product.url,
      sameAs: [abs(path)],
      applicationCategory: product.appCategory,
      operatingSystem: "Web",
      description: product.definition,
      image: { "@type": "ImageObject", url: `${abs(path)}/opengraph-image`, width: 1200, height: 630 },
      featureList: product.highlights,
      creator: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
    },
    faqNode(path, product.faq),
    crumbs([
      { name: "Products", path: "/products" },
      { name: product.name, path },
    ]),
  );
}

export function toolsSchema() {
  const path = "/tools";
  return graph(
    webPage("CollectionPage", path, tools.seo.title, tools.seo.description, {
      breadcrumb: { "@id": `${abs(path)}#breadcrumb` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: tools.items.map((t, n) => ({ "@type": "ListItem", position: n + 1, name: t.name, url: abs(`/tools/${t.slug}`) })),
      },
    }),
    crumbs([{ name: "Tools", path }]),
  );
}

export function toolSchema(tool: Tool) {
  const path = `/tools/${tool.slug}`;
  const repo = repoById(tool.repoId);
  const codeRepository = repoUrl(repo);
  return graph(
    webPage("ItemPage", path, tool.seo.title, tool.seo.description, {
      breadcrumb: { "@id": `${abs(path)}#breadcrumb` },
      mainEntity: { "@id": `${abs(path)}#app` },
    }),
    {
      "@type": codeRepository ? ["SoftwareApplication", "SoftwareSourceCode"] : "SoftwareApplication",
      "@id": `${abs(path)}#app`,
      name: tool.name,
      url: abs(path),
      ...(codeRepository ? { sameAs: [codeRepository], codeRepository } : {}),
      ...(repo.license ? { license: repo.license.url, isAccessibleForFree: true } : {}),
      // A repository with a release line releases on every push, so a pinned version would be stale within hours.
      ...(repo.version && !repo.releaseLine ? { softwareVersion: repo.version.value } : {}),
      ...(tool.partOf ? { isPartOf: { "@id": `${abs(`/products/${tool.partOf}`)}#app` } } : {}),
      inLanguage: "en-AU",
      keywords: [tool.name, tool.category, "SI coding agents", "agentic software engineering"],
      applicationCategory: "DeveloperApplication",
      ...(repo.platforms.length ? { operatingSystem: repo.platforms.join(", ") } : {}),
      description: tool.definition,
      image: { "@type": "ImageObject", url: `${abs(path)}/opengraph-image`, width: 1200, height: 630 },
      featureList: tool.highlights,
      creator: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
    },
    faqNode(path, tool.faq),
    crumbs([
      { name: "Tools", path: "/tools" },
      { name: tool.name, path },
    ]),
  );
}

const byline = (author: string) =>
  author === site.founder.name
    ? { "@type": "Person", "@id": FOUNDER_ID, name: site.founder.name, jobTitle: site.founder.role, url: FOUNDER_ID }
    : author === site.brand
      ? { "@type": "Organization", "@id": ORG_ID, name: site.brand, url: abs("/") }
      : { "@type": "Person", name: author };

type ImageNode = { "@type": "ImageObject"; url: string; width: number; height: number; caption?: string; creditText?: string };

const cardImage = (path: string): ImageNode => ({ "@type": "ImageObject", url: `${abs(path)}/opengraph-image`, width: 1200, height: 630 });

// What a voice assistant should read aloud: the headline and the lede, not every section heading.
const STORY_SPEAKABLE = [".hero__title", ".chapter--intro .lede"];
const CASE_STUDY_SPEAKABLE = [".hero__title", ".lede--wide"];

type ArticleInput = {
  type: "BlogPosting" | "NewsArticle" | "Article";
  path: string;
  headline: string;
  description: string;
  published?: string;
  modified: string;
  author: string;
  section: string;
  keywords: readonly string[];
  words: number;
  minutes: number;
  images: ImageNode[];
  thumbnail?: string;
  speakable: string[];
  partOf: object;
  content: ArticleText;
  about?: readonly string[];
  citations?: { name: string; url: string }[];
  extra?: Record<string, unknown>;
};

// The one Article-family node. News, blog and case studies differ only in the type, the facts they pass
// in and the part-of page, so a property added here reaches all three.
function articleNode(a: ArticleInput) {
  const url = abs(a.path);
  const mentions = findToolMentions(a.content);
  return {
    "@type": a.type,
    "@id": `${url}${a.type === "BlogPosting" ? "#post" : "#article"}`,
    headline: a.headline.slice(0, 110),
    description: a.description,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url, breadcrumb: { "@id": `${url}#breadcrumb` } },
    image: a.images,
    thumbnailUrl: a.thumbnail ?? must(a.images[0], "article image").url,
    ...(a.published ? { datePublished: a.published } : {}),
    dateModified: a.modified,
    inLanguage: LANGUAGE,
    isAccessibleForFree: true,
    articleSection: a.section,
    keywords: a.keywords.join(", "),
    wordCount: a.words,
    timeRequired: `PT${a.minutes}M`,
    author: byline(a.author),
    publisher: { "@id": ORG_ID },
    isPartOf: a.partOf,
    speakable: { "@type": "SpeakableSpecification", cssSelector: a.speakable },
    ...(a.about?.length ? { about: a.about.map((name) => ({ "@type": "Thing", name })) } : {}),
    ...(mentions.length ? { mentions: mentions.map((tool) => ({ "@type": "SoftwareApplication", "@id": `${abs(toolPath(tool))}#app`, name: tool.name, url: abs(toolPath(tool)) })) } : {}),
    ...(a.citations?.length ? { citation: a.citations.map(({ name, url: href }) => ({ "@type": "CreativeWork", name, url: href })) } : {}),
    ...a.extra,
  };
}

export function blogSchema(posts: Post[], path = "/blog") {
  return graph(
    {
      "@type": "Blog",
      "@id": BLOG_ID,
      url: abs(path),
      name: `${site.brand} — ${blog.title}`,
      description: blog.seo.description,
      inLanguage: LANGUAGE,
      publisher: { "@id": ORG_ID },
      isPartOf: { "@id": SITE_ID },
      blogPost: posts.map((p) => ({ "@id": `${abs(`/blog/${p.slug}`)}#post` })),
    },
    crumbs(sectionTrail("blog")),
  );
}

export function postSchema(post: Post) {
  const path = `/blog/${post.slug}`;
  return graph(
    articleNode({
      type: "BlogPosting",
      path,
      headline: post.title,
      description: post.seoDescription,
      published: post.published,
      modified: post.modified,
      author: post.author,
      section: postSection(post.tags),
      keywords: post.tags,
      words: post.words,
      minutes: post.minutes,
      images: [cardImage(path)],
      speakable: STORY_SPEAKABLE,
      partOf: { "@type": "Blog", "@id": BLOG_ID, url: abs("/blog") },
      content: post,
      about: post.tags,
    }),
    ...(post.faq.length ? [faqNode(path, post.faq)] : []),
    crumbs(articleTrail("blog", post.title, post.slug)),
  );
}

export function guideSchema(guide: Post) {
  const path = `/guides/${guide.slug}`;
  const url = abs(path);
  return graph(
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: guide.title,
      description: guide.seoDescription,
      url,
      mainEntityOfPage: url,
      image: { "@type": "ImageObject", url: `${url}/opengraph-image`, width: 1200, height: 630 },
      datePublished: guide.published,
      dateModified: guide.modified,
      inLanguage: LANGUAGE,
      keywords: guide.tags.join(", "),
      author: byline(guide.author),
      publisher: { "@id": ORG_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    crumbs([
      { name: "Guides", path: "/guides" },
      { name: guide.title, path },
    ]),
  );
}

const NEWS_PATH = "/news";

const photoUrl = (src: string, size: "small" | "large") => (src.startsWith("/") ? abs(src) : xImage(src, size, "jpg"));

const newsImage = (path: string, hero: NewsImage | null): ImageNode[] => [
  ...(hero ? [{ "@type": "ImageObject" as const, url: photoUrl(hero.src, "large"), width: hero.width, height: hero.height, caption: hero.alt, creditText: hero.credit }] : []),
  cardImage(path),
];

export function newsIndexSchema(stories: { item: NewsItem; hero: NewsImage | null }[], path = NEWS_PATH) {
  return graph(
    webPage("CollectionPage", path, `${site.brand} — ${news.title}`, news.seo.description, {
      breadcrumb: { "@id": `${abs(NEWS_PATH)}#breadcrumb` },
      publisher: { "@id": ORG_ID },
      about: ["Artificial intelligence", "Technology", "Web3"].map((name) => ({ "@type": "Thing", name })),
      mainEntity: {
        "@type": "ItemList",
        itemListOrder: "https://schema.org/ItemListOrderDescending",
        numberOfItems: stories.length,
        itemListElement: stories.map(({ item }, n) => ({ "@type": "ListItem", position: n + 1, url: abs(`${NEWS_PATH}/${item.slug}`), name: item.title })),
      },
    }),
    ...(path === NEWS_PATH ? [faqNode(NEWS_PATH, news.faq.items)] : []),
    crumbs(sectionTrail("news")),
  );
}

export function newsArticleSchema(item: NewsItem, hero: NewsImage | null) {
  const path = `${NEWS_PATH}/${item.slug}`;
  return graph(
    articleNode({
      type: "NewsArticle",
      path,
      headline: item.title,
      description: item.seoDescription,
      published: item.published,
      modified: item.modified,
      author: item.author,
      section: item.category,
      keywords: [item.category, ...item.tags],
      words: item.words,
      minutes: item.minutes,
      images: newsImage(path, hero),
      thumbnail: hero ? photoUrl(hero.src, "small") : undefined,
      speakable: STORY_SPEAKABLE,
      partOf: { "@type": "CollectionPage", "@id": `${abs(NEWS_PATH)}#webpage`, url: abs(NEWS_PATH) },
      content: item,
      about: item.tags,
      citations: item.sources.map((s) => ({ name: s.title, url: s.url })),
      extra: item.x ? { discussionUrl: item.x } : {},
    }),
    ...(item.faq.length ? [faqNode(path, item.faq)] : []),
    crumbs(articleTrail("news", item.title, item.slug)),
  );
}

const CASE_STUDIES_PATH = "/case-studies";

export function caseStudiesIndexSchema(studies: ProductCaseStudy[], path = CASE_STUDIES_PATH) {
  return graph(
    webPage("CollectionPage", path, caseStudiesCopy.title, "Product use cases for Spectrum Web Co products. Desk studies are commissioned by Omega Labs; the other studies name no customer. No outcome figures are shown.", {
      breadcrumb: { "@id": `${abs(CASE_STUDIES_PATH)}#breadcrumb` },
      publisher: { "@id": ORG_ID },
      mainEntity: {
        "@type": "ItemList",
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        numberOfItems: studies.length,
        itemListElement: studies.map((study, n) => ({
          "@type": "ListItem",
          position: n + 1,
          url: abs(`${CASE_STUDIES_PATH}/${study.slug}`),
          name: study.title,
        })),
      },
    }),
    crumbs(sectionTrail("caseStudies")),
  );
}

export function caseStudySchema(study: ProductCaseStudy) {
  const path = `${CASE_STUDIES_PATH}/${study.slug}`;
  return graph(
    articleNode({
      type: "Article",
      path,
      headline: study.title,
      description: study.seoDescription,
      published: study.publishedOn && caseStudyStamp(study.publishedOn),
      modified: caseStudyStamp(study.modified),
      author: site.brand,
      section: CASE_STUDY_SECTION,
      keywords: study.tags,
      words: study.words,
      minutes: study.minutes,
      images: [cardImage(path)],
      speakable: CASE_STUDY_SPEAKABLE,
      partOf: { "@type": "CollectionPage", "@id": `${abs(CASE_STUDIES_PATH)}#webpage`, url: abs(CASE_STUDIES_PATH) },
      content: study,
      about: [study.product],
      citations: study.sources.flatMap(({ title, url }) => (url ? [{ name: title, url }] : [])),
      extra: {
        encoding: {
          "@type": "MediaObject",
          contentUrl: abs(`/api/case-studies/${study.slug}/pdf`),
          encodingFormat: "application/pdf",
          name: `${study.slug}-case-study.pdf`,
        },
      },
    }),
    ...(study.faq.length ? [faqNode(path, study.faq)] : []),
    crumbs(articleTrail("caseStudies", study.title, study.slug)),
  );
}
