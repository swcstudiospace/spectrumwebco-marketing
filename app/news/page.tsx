import { ButtonLink } from "@/components/ButtonLink";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { NewsCard } from "@/components/news/NewsCard";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { news, site } from "@/lib/content";
import { getNewsWithMedia } from "@/lib/news";
import { deskScene, newsIndexLabels } from "@/lib/news-stage";
import { isDark } from "@/lib/rigs/states";
import { newsIndexSchema } from "@/lib/schema";
import { pageMetadata, sectionTrail, trailItems } from "@/lib/seo";
import "./news.css";

export const revalidate = 900;

export const metadata = pageMetadata({ ...news.seo, path: "/news" });

export default async function NewsPage() {
  const stories = await getNewsWithMedia();
  const [lead, ...more] = stories;
  const labels = newsIndexLabels({
    lead: lead ? lead.item : null,
    moreCount: more.length,
    items: stories.map(({ item }) => item),
    handle: site.social.x.handle,
  });

  return (
    <SpinePage rig="wire" mode="Newsroom" labels={labels} label="Spectrum Web Co news">
      <JsonLd data={newsIndexSchema(stories.map(({ item, media }) => ({ item, hero: media.hero })))} />
      <IntroChapter scene="hero" chapter={news.eyebrow} eyebrow={news.eyebrow} title={news.title}>
        <p className="lede" data-hero-item>
          {news.intro}
        </p>
        <div className="actions" data-hero-item>
          <ButtonLink href={news.follow.ctas[0].href} external>
            {news.follow.ctas[0].label}
          </ButtonLink>
        </div>
        <Breadcrumbs items={trailItems(sectionTrail("news"))} />
      </IntroChapter>

      {lead ? (
        <Chapter scene={deskScene("latest", lead.item.category)} chapter={news.latest} dark={isDark("wire", deskScene("latest", lead.item.category))}>
          <p className="eyebrow" data-reveal>
            {news.latest}
          </p>
          <NewsCard item={lead.item} image={lead.media.hero} lead />
        </Chapter>
      ) : (
        <Chapter scene="empty" chapter={news.empty.title} dark={isDark("wire", "empty")}>
          <p className="eyebrow" data-reveal>
            {news.latest}
          </p>
          <h2 className="chapter__title" data-split>
            {news.empty.title}
          </h2>
          <p className="body-copy" data-reveal>
            {news.empty.body}
          </p>
          <div className="actions" data-reveal>
            <ButtonLink href={news.follow.ctas[0].href} external>
              {news.follow.ctas[0].label}
            </ButtonLink>
          </div>
        </Chapter>
      )}

      {more.length ? (
        <Chapter scene="archive" chapter={news.archive} dark={isDark("wire", "archive")}>
          <p className="eyebrow" data-reveal>
            {news.archive}
          </p>
          <div className="post-list">
            {more.map(({ item, media }) => (
              <NewsCard key={item.slug} item={item} image={media.hero} compact />
            ))}
          </div>
        </Chapter>
      ) : null}

      <Chapter scene="desks" chapter={news.desks.eyebrow} dark={isDark("wire", "desks")}>
        <p className="eyebrow" data-reveal>
          {news.desks.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {news.desks.title}
        </h2>
        <p className="body-copy" data-reveal>
          {news.desks.body}
        </p>
        <ul className="tick-blocks news-desks" data-reveal>
          {news.desks.items.map((desk) => (
            <li key={desk.name}>
              <span className="badge">{desk.name}</span>
              <span>{desk.line}</span>
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="standards" chapter={news.standards.eyebrow} dark={isDark("wire", "standards")}>
        <p className="eyebrow" data-reveal>
          {news.standards.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {news.standards.title}
        </h2>
        <p className="body-copy" data-reveal>
          {news.standards.body}
        </p>
        <ul className="tick-blocks" data-reveal>
          {news.standards.items.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Chapter>

      <Chapter id="faq" scene="faq" chapter={news.faq.eyebrow} dark={isDark("wire", "faq")} faq>
        <p className="eyebrow" data-reveal>
          {news.faq.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {news.faq.title}
        </h2>
        <FaqList items={news.faq.items} name="faq-news" />
      </Chapter>

      <Chapter scene="follow" chapter={news.follow.eyebrow} dark={isDark("wire", "follow")}>
        <p className="eyebrow" data-reveal>
          {news.follow.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {news.follow.title}
        </h2>
        <p className="body-copy" data-reveal>
          {news.follow.body}
        </p>
        <div className="actions" data-reveal>
          <ButtonLink href={news.follow.ctas[0].href} variant="light" external>
            {news.follow.ctas[0].label}
          </ButtonLink>
          <a href={news.follow.ctas[1].href} className="btn btn--ghost-light">
            <span className="btn__label">{news.follow.ctas[1].label}</span>
          </a>
        </div>
      </Chapter>
      <Outro scene="follow" />
    </SpinePage>
  );
}
