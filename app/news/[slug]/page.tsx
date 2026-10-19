import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { NewsCard } from "@/components/news/NewsCard";
import { NewsPhoto, PlayBadge } from "@/components/news/NewsPhoto";
import { XPostCard } from "@/components/news/XPostCard";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { formatDate } from "@/lib/blog";
import { news, site } from "@/lib/content";
import { getNews, getNewsItem, getNewsMedia } from "@/lib/news";
import { deskScene, newsArticleLabels } from "@/lib/news-stage";
import { getXDraft } from "@/lib/x-draft";
import { PAPER } from "@/lib/rigs/states/paper";
import { isDark } from "@/lib/rigs/states";
import { newsArticleSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import "../news.css";

export const dynamicParams = false;
export const revalidate = 900;

export function generateStaticParams() {
  return getNews().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata(props: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const item = getNewsItem(slug);
  if (!item) return {};
  return pageMetadata({
    title: item.seoTitle,
    description: item.seoDescription || item.summary,
    path: `/news/${item.slug}`,
    type: "article",
    published: item.published,
    modified: item.modified,
    authors: [item.author],
    tags: [item.category, ...item.tags],
    feed: "/news/rss.xml",
  });
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function NewsArticlePage(props: PageProps<"/news/[slug]">) {
  const { slug } = await props.params;
  const item = getNewsItem(slug);
  if (!item) notFound();

  const all = getNews();
  const index = all.findIndex((n) => n.slug === item.slug);
  const next = all.length > 1 ? all[(index + 1) % all.length] : null;
  const [media, nextMedia] = await Promise.all([getNewsMedia(item), next ? getNewsMedia(next) : null]);
  const { post, hero, gallery } = media;
  const draft = item.x ? null : getXDraft(item.slug);
  const url = new URL(`/news/${item.slug}`, site.url).toString();
  const shareText = draft ? draft.text.split("\n").find((line) => line.trim()) ?? item.title : item.title;
  const share = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}&via=spectrumwebco`;
  const scene = (k: number) => `s${Math.min(k, PAPER.sections - 1)}`;
  const heroScene = deskScene("hero", item.category);
  const updated = item.modified.slice(0, 10) !== item.published.slice(0, 10) ? item.modified.slice(0, 10) : null;
  const labels = newsArticleLabels({
    item,
    sectionCount: PAPER.sections,
    heroCredit: hero?.credit ?? null,
    postHandle: post?.author.handle ?? null,
    siteHandle: site.social.x.handle,
  });

  return (
    <SpinePage rig="paper" mode="Newsroom" labels={labels} label={item.title}>
      <JsonLd data={newsArticleSchema(item, hero)} />
      <IntroChapter scene={heroScene} chapter={item.title} eyebrow={`${news.eyebrow} · ${item.category}`} title={item.title}>
        {item.summary ? (
          <p className="lede" data-hero-item>
            {item.summary}
          </p>
        ) : null}
        <p className="post-meta" data-hero-item>
          <time dateTime={item.published}>{formatDate(item.date)}</time>
          {updated ? (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {news.article.updated} <time dateTime={item.modified}>{formatDate(updated)}</time>
              </span>
            </>
          ) : null}
          <span aria-hidden="true">·</span>
          {item.author === site.founder.name ? (
            <Link href="/about#founder" rel="author">
              {item.author}
            </Link>
          ) : (
            <span>{item.author}</span>
          )}
          <span aria-hidden="true">·</span>
          <span>
            {item.minutes} {news.article.minutes}
          </span>
        </p>
        {item.tags.length ? (
          <p className="tag-list" data-hero-item>
            {item.tags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </p>
        ) : null}
      </IntroChapter>

      {hero ? (
        <Chapter scene="photo" chapter={news.article.photo} wide dark={isDark("paper", "photo")}>
          <figure className="news-figure" data-reveal>
            {hero.video && hero.href ? (
              <a href={hero.href} target="_blank" rel="noopener noreferrer" className="news-figure__frame">
                <NewsPhoto image={hero} sizes="(max-width: 1199px) 100vw, 560px" />
                <PlayBadge label={news.article.watchOnX} />
              </a>
            ) : (
              <div className="news-figure__frame">
                <NewsPhoto image={hero} sizes="(max-width: 1199px) 100vw, 560px" />
              </div>
            )}
            <figcaption className="news-figure__caption">
              {news.article.credit}:{" "}
              {hero.href ? (
                <a href={hero.href} target="_blank" rel="noopener noreferrer">
                  {hero.credit}
                </a>
              ) : (
                hero.credit
              )}
            </figcaption>
          </figure>
          {gallery.length ? (
            <div className={`news-gallery news-gallery--${Math.min(gallery.length, 4)}`} data-reveal>
              {gallery.slice(0, 4).map((img) => (
                <a key={img.src} href={img.href ?? hero.href} target="_blank" rel="noopener noreferrer" className="news-gallery__item">
                  <NewsPhoto image={img} sizes="(max-width: 1199px) 50vw, 270px" />
                  {img.video ? <PlayBadge /> : null}
                </a>
              ))}
            </div>
          ) : null}
        </Chapter>
      ) : null}

      {item.intro ? (
        <Chapter scene="story" chapter={news.article.story} wide dark={isDark("paper", "story")}>
          <div className="prose prose--lead" data-prose dangerouslySetInnerHTML={{ __html: item.intro }} />
        </Chapter>
      ) : null}

      {item.sections.map((section, k) => (
        <Chapter key={section.id} id={section.id} scene={scene(k)} chapter={section.title} wide dark={isDark("paper", scene(k))}>
          <p className="eyebrow" data-reveal>
            {pad(k + 1)} / {pad(item.sections.length)}
          </p>
          <h2 className="chapter__title" data-split>
            {section.title}
          </h2>
          <div className="prose" data-prose dangerouslySetInnerHTML={{ __html: section.html }} />
        </Chapter>
      ))}

      {post ? (
        <Chapter scene="post" chapter={news.article.post} wide dark={isDark("paper", "post")}>
          <p className="eyebrow" data-reveal>
            {news.article.post}
          </p>
          <h2 className="chapter__title" data-split>
            {news.article.postTitle}
          </h2>
          <p className="body-copy" data-reveal>
            {news.article.postBody}
          </p>
          <XPostCard post={post} alt={item.title} />
        </Chapter>
      ) : draft ? (
        <Chapter scene="post" chapter={news.article.post} wide dark={isDark("paper", "post")}>
          <p className="eyebrow" data-reveal>
            {news.article.post}
          </p>
          <h2 className="chapter__title" data-split>
            {news.article.draftTitle}
          </h2>
          <p className="body-copy" data-reveal>
            {news.article.draftBody}
          </p>
          <figure className="news-figure" data-reveal>
            <div className="news-figure__frame">
              <NewsPhoto
                image={{ src: draft.media, alt: draft.alt, width: 1600, height: 900, credit: site.brand }}
                sizes="(max-width: 1199px) 100vw, 560px"
              />
            </div>
          </figure>
          <p className="body-copy news-draft__text" data-reveal>
            {draft.text}
          </p>
          <div className="actions" data-reveal>
            <ButtonLink href={share} variant="ghost-light" external>
              {news.article.share}
            </ButtonLink>
          </div>
        </Chapter>
      ) : null}

      {item.sources.length ? (
        <Chapter scene="sources" chapter={news.article.sources} dark={isDark("paper", "sources")}>
          <p className="eyebrow" data-reveal>
            {news.article.sources}
          </p>
          <h2 className="chapter__title" data-split>
            {news.article.sourcesTitle}
          </h2>
          <ol className="news-sources" data-reveal>
            {item.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  <span className="news-sources__title">{source.title}</span>
                  <span className="news-sources__domain">{source.domain}</span>
                </a>
              </li>
            ))}
          </ol>
        </Chapter>
      ) : null}

      {item.faq.length ? (
        <Chapter id="faq" scene="faq" chapter={news.article.faq} dark={isDark("paper", "faq")} faq>
          <p className="eyebrow" data-reveal>
            {news.article.faq}
          </p>
          <h2 className="chapter__title" data-split>
            {news.article.faqTitle}
          </h2>
          <FaqList items={item.faq} name={`faq-${item.slug}`} />
        </Chapter>
      ) : null}

      <Chapter scene="end" chapter={news.article.end} dark={isDark("paper", "end")}>
        <p className="eyebrow" data-reveal>
          {news.article.end}
        </p>
        <h2 className="chapter__title" data-split>
          {news.article.endTitle}
        </h2>
        <p className="body-copy" data-reveal>
          {news.article.endBody}
        </p>
        <div className="actions" data-reveal>
          <ButtonLink href={site.cta.primary.href} variant="light">
            {site.cta.primary.label}
          </ButtonLink>
          <ButtonLink href={share} variant="ghost-light" external>
            {news.article.share}
          </ButtonLink>
        </div>
        {next && nextMedia ? (
          <div className="post-next">
            <p className="eyebrow" data-reveal>
              {news.article.next}
            </p>
            <NewsCard item={next} image={nextMedia.hero} compact />
          </div>
        ) : null}
        <p className="back-link" data-reveal>
          <Link href="/news" className="text-link">
            {news.article.back}
          </Link>
        </p>
      </Chapter>
      <Outro scene="end" />
    </SpinePage>
  );
}
