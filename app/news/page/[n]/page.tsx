import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ListingGrid } from "@/components/listing/ListingGrid";
import { NewsCard } from "@/components/news/NewsCard";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { news, site } from "@/lib/content";
import { getNewsWithMedia } from "@/lib/news";
import { newsIndexLabels } from "@/lib/news-stage";
import { pageSlice, parsePage } from "@/lib/listing-pages";
import { isDark } from "@/lib/rigs/states";
import { newsIndexSchema } from "@/lib/schema";
import { pageMetadata, sectionTrail, trailItems } from "@/lib/seo";
import { must } from "@/lib/must";
import "../../news.css";

export const revalidate = 900;

export async function generateStaticParams() {
  const { pages } = pageSlice((await getNewsWithMedia()).slice(1), 1);
  return Array.from({ length: pages - 1 }, (_, k) => ({ n: String(k + 2) }));
}

export async function generateMetadata(props: PageProps<"/news/page/[n]">): Promise<Metadata> {
  const { n } = await props.params;
  const page = parsePage(n, pageSlice((await getNewsWithMedia()).slice(1), 1).pages);
  if (page < 2 || String(page) !== n) return {};
  return pageMetadata({ ...news.seo, title: `${news.seo.title} — page ${page}`, path: `/news/page/${page}` });
}

export default async function NewsListingPage(props: PageProps<"/news/page/[n]">) {
  const { n } = await props.params;
  const stories = await getNewsWithMedia();
  if (n === "1") permanentRedirect("/news");
  const page = parsePage(n, pageSlice(stories.slice(1), 1).pages);
  if (page < 2 || String(page) !== n) notFound();
  const [lead, ...more] = stories;
  const { items, pages } = pageSlice(more, page);
  const labels = newsIndexLabels({
    lead: lead ? lead.item : null,
    moreCount: more.length,
    items: stories.map(({ item }) => item),
    handle: site.social.x.handle,
  });

  return (
    <SpinePage rig="wire" mode="Newsroom" labels={labels} label="Spectrum Web Co news">
      <JsonLd data={newsIndexSchema(stories.map(({ item, media }) => ({ item, hero: must(media, "news media").hero })), `/news/page/${page}`)} />
      <IntroChapter scene="hero" chapter={news.eyebrow} eyebrow={news.eyebrow} title={`${news.title} — page ${page}`}>
        <p className="lede" data-hero-item>
          {news.intro}
        </p>
        <Breadcrumbs items={trailItems(sectionTrail("news"))} />
      </IntroChapter>

      <Chapter scene="archive" chapter={news.archive} dark={isDark("wire", "archive")} wide>
        <p className="eyebrow" data-reveal>
          {news.archive}
        </p>
        <ListingGrid
          basePath="/news"
          page={page}
          pages={pages}
          cards={items.map(({ item, media }) => (
            <NewsCard key={item.slug} item={item} image={must(media, "news media").hero} compact />
          ))}
        />
      </Chapter>
      <Outro scene="follow" />
    </SpinePage>
  );
}
