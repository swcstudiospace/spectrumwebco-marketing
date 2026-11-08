import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { PostCard } from "@/components/PostCard";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { RelatedLinks } from "@/components/seo/RelatedLinks";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { postMetadata } from "@/lib/article-seo";
import { formatDate, getPost, getPosts } from "@/lib/blog";
import { chunkSection } from "@/lib/case-study-reading";
import { blog, site } from "@/lib/content";
import { findToolMentions, toolPath } from "@/lib/entities";
import { relatedPosts } from "@/lib/related";
import { BOOK } from "@/lib/rigs/states/book";
import { isDark } from "@/lib/rigs/states";
import { postSchema } from "@/lib/schema";
import { articleTrail, trailItems } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) return {};
  return postMetadata(post);
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function PostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();

  const related = relatedPosts(post, getPosts(), 3);
  const mentions = findToolMentions(post).map((tool) => ({ name: tool.name, href: toolPath(tool) }));
  const url = new URL(`/blog/${post.slug}`, site.url).toString();
  const share = `https://x.com/intent/post?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}&via=spectrumwebco`;
  const scene = (k: number) => `s${Math.min(k, BOOK.sections - 1)}`;
  const faqScene = scene(post.sections.length);
  const labels = [
    { key: "book", text: "Now reading" },
    ...post.sections.slice(0, BOOK.sections).map((section, k) => ({ key: `sec-${k}`, text: section.title })),
    ...(post.faq.length && post.sections.length < BOOK.sections ? [{ key: `sec-${post.sections.length}`, text: blog.post.faq }] : []),
  ];

  return (
    <SpinePage rig="book" mode="Reading" labels={labels} label={post.title} story>
      <JsonLd data={postSchema(post)} />
      <IntroChapter scene="hero" chapter={post.title} eyebrow={`${blog.eyebrow} · ${formatDate(post.date)}`} title={post.title}>
        {post.description ? (
          <p className="lede" data-hero-item>
            {post.description}
          </p>
        ) : null}
        <p className="post-meta" data-hero-item>
          {post.author === site.founder.name ? (
            <Link href="/about#founder" rel="author">
              {post.author}
            </Link>
          ) : (
            <span>{post.author}</span>
          )}
          <span aria-hidden="true">·</span>
          <span>
            {post.minutes} {blog.post.minutes}
          </span>
        </p>
        {post.tags.length ? (
          <p className="tag-list" data-hero-item>
            {post.tags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </p>
        ) : null}
        <Breadcrumbs items={trailItems(articleTrail("blog", post.title, post.slug))} />
      </IntroChapter>

      {post.intro ? (
        <Chapter scene="intro" chapter="Introduction" wide dark={isDark("book", "intro")}>
          <div className="prose prose--lead" data-prose dangerouslySetInnerHTML={{ __html: post.intro }} />
        </Chapter>
      ) : null}

      {post.sections.flatMap((section, k) => {
        // One beat per unit: a heading or lead-in stays with the block it introduces, so it never sits alone.
        const units = chunkSection(section.html, { targetWords: 1, maxWords: 1, minTailWords: 0 });
        const beats = units.length ? units : [""];
        return beats.map((block, b) => (
          <Chapter
            key={`${section.id}-${b}`}
            id={b === 0 ? section.id : undefined}
            scene={scene(k)}
            chapter={section.title}
            wide
            dark={isDark("book", scene(k))}
          >
            {b === 0 ? (
              <>
                <p className="eyebrow" data-reveal>
                  {pad(k + 1)} / {pad(post.sections.length)}
                </p>
                <h2 className="chapter__title" data-split>
                  {section.title}
                </h2>
              </>
            ) : null}
            {block ? <div className="prose" data-prose dangerouslySetInnerHTML={{ __html: block }} /> : null}
          </Chapter>
        ));
      })}

      {post.faq.length ? (
        <Chapter id="faq" scene={faqScene} chapter={blog.post.faq} dark={isDark("book", faqScene)} faq>
          <p className="eyebrow" data-reveal>
            {blog.post.faq}
          </p>
          <h2 className="chapter__title" data-split>
            {blog.post.faqTitle}
          </h2>
          <FaqList items={post.faq} name={`faq-${post.slug}`} />
        </Chapter>
      ) : null}

      <Chapter scene="end" chapter={blog.post.end} dark={isDark("book", "end")}>
        <p className="eyebrow" data-reveal>
          {blog.post.end}
        </p>
        <h2 className="chapter__title" data-split>
          {blog.post.endTitle}
        </h2>
        <p className="body-copy" data-reveal>
          {blog.post.endBody}
        </p>
        <div className="actions" data-reveal>
          <ButtonLink href={site.cta.primary.href} variant="light">
            {site.cta.primary.label}
          </ButtonLink>
          <ButtonLink href={share} variant="ghost-light" external>
            {blog.post.share}
          </ButtonLink>
        </div>
        <RelatedLinks title={blog.post.mentions} links={mentions} />
        {related.length ? (
          <div className="post-next">
            <p className="eyebrow" data-reveal>
              {blog.post.related}
            </p>
            <div className="post-list">
              {related.map((entry) => (
                <PostCard key={entry.slug} post={entry} compact />
              ))}
            </div>
          </div>
        ) : null}
        <p className="back-link" data-reveal>
          <Link href="/blog" className="text-link">
            {blog.post.back}
          </Link>
        </p>
      </Chapter>
      <Outro scene="end" />
    </SpinePage>
  );
}
