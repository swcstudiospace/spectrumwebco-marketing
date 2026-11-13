import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { ListingGrid } from "@/components/listing/ListingGrid";
import { PostCard } from "@/components/PostCard";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { getPosts } from "@/lib/blog";
import { blog } from "@/lib/content";
import { pageSlice } from "@/lib/listing-pages";
import { isDark } from "@/lib/rigs/states";
import { blogSchema } from "@/lib/schema";
import { pageMetadata, sectionTrail, trailItems } from "@/lib/seo";
import { must } from "@/lib/must";

export const metadata = pageMetadata({ ...blog.seo, path: "/blog" });

export default function BlogPage() {
  const posts = getPosts();
  const [latest, ...rest] = posts;
  const { items, pages } = pageSlice(rest, 1);
  const labels = [
    { key: "stacks", text: "The stacks" },
    { key: "latest", text: latest ? latest.title : blog.latest },
    { key: "catalog", text: "Topic index" },
  ];

  return (
    <SpinePage rig="library" mode="Library" labels={labels} label="Spectrum Web Co blog">
      <JsonLd data={blogSchema(posts)} />
      <IntroChapter scene="hero" chapter={blog.eyebrow} eyebrow={blog.eyebrow} title={blog.title}>
        <p className="lede" data-hero-item>
          {blog.intro}
        </p>
        <Breadcrumbs items={trailItems(sectionTrail("blog"))} />
      </IntroChapter>

      {latest ? (
        <Chapter scene="latest" chapter={blog.latest} dark={isDark("library", "latest")}>
          <p className="eyebrow" data-reveal>
            {blog.latest}
          </p>
          <PostCard post={latest} compact={false} />
        </Chapter>
      ) : (
        <Chapter scene="latest" chapter={blog.latest} dark={isDark("library", "latest")}>
          <p className="body-copy" data-reveal>
            {blog.empty}
          </p>
        </Chapter>
      )}

      {rest.length ? (
        <Chapter scene="archive" chapter={blog.archive} dark={isDark("library", "archive")} wide>
          <p className="eyebrow" data-reveal>
            {blog.archive}
          </p>
          <ListingGrid
            basePath="/blog"
            page={1}
            pages={pages}
            cards={items.map((post) => (
              <PostCard key={post.slug} post={post} compact />
            ))}
          />
        </Chapter>
      ) : null}

      <Chapter scene="topics" chapter={blog.topics.eyebrow} dark={isDark("library", "topics")}>
        <p className="eyebrow" data-reveal>
          {blog.topics.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {blog.topics.title}
        </h2>
        <p className="body-copy" data-reveal>
          {blog.topics.body}
        </p>
        <ul className="tick-blocks" data-reveal>
          {blog.topics.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="follow" chapter={blog.follow.eyebrow} dark={isDark("library", "follow")}>
        <p className="eyebrow" data-reveal>
          {blog.follow.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {blog.follow.title}
        </h2>
        <p className="body-copy" data-reveal>
          {blog.follow.body}
        </p>
        <div className="actions" data-reveal>
          <ButtonLink href={must(blog.follow.ctas[0], "primary follow cta").href} variant="light" external>
            {must(blog.follow.ctas[0], "primary follow cta").label}
          </ButtonLink>
          <a href={must(blog.follow.ctas[1], "secondary follow cta").href} className="btn btn--ghost-light">
            <span className="btn__label">{must(blog.follow.ctas[1], "secondary follow cta").label}</span>
          </a>
        </div>
      </Chapter>
      <Outro scene="follow" />
    </SpinePage>
  );
}
