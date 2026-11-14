import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { formatDate } from "@/lib/blog";
import { chunkSection } from "@/lib/case-study-reading";
import { guidesCopy, site } from "@/lib/content";
import { getGuide } from "@/lib/guides";
import { isDark } from "@/lib/rigs/states";
import { ASTROLABE } from "@/lib/rigs/states/astrolabe";
import { guideSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { currentUser } from "@/lib/supabase/server";

export async function generateMetadata(props: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.seoTitle,
    description: guide.seoDescription,
    path: `/guides/${guide.slug}`,
    type: "article",
    published: guide.published,
    modified: guide.modified,
    authors: [guide.author],
    tags: guide.tags,
  });
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function GuidePage(props: PageProps<"/guides/[slug]">) {
  const { slug } = await props.params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const user = await currentUser();
  const unlocked = Boolean(user);
  const scene = (k: number) => `s${Math.min(k, ASTROLABE.sections - 1)}`;
  const labels = [
    { key: "astrolabe", text: "Guide" },
    { key: "needle", text: "Start here" },
    { key: "clasp", text: guidesCopy.locked },
    ...guide.sections.slice(0, ASTROLABE.sections).map((section, k) => ({ key: `sec-${k}`, text: section.title })),
  ];
  const next = `/login?next=${encodeURIComponent(`/guides/${guide.slug}`)}`;

  return (
    <SpinePage rig="astrolabe" mode="Guide" labels={labels} label={guide.title}>
      <JsonLd data={guideSchema(guide)} />
      <IntroChapter scene="hero" chapter={guide.title} eyebrow={`${guidesCopy.eyebrow} · ${formatDate(guide.date)}`} title={guide.title}>
        {guide.description ? (
          <p className="lede" data-hero-item>
            {guide.description}
          </p>
        ) : null}
        <p className="post-meta" data-hero-item>
          {guide.author === site.founder.name ? (
            <Link href="/about#founder" rel="author">
              {guide.author}
            </Link>
          ) : (
            <span>{guide.author}</span>
          )}
          <span aria-hidden="true">·</span>
          <span>
            {guide.minutes} {guidesCopy.guide.minutes}
          </span>
          <span aria-hidden="true">·</span>
          <span>{unlocked ? "Unlocked" : guidesCopy.locked}</span>
        </p>
      </IntroChapter>

      {guide.intro ? (
        <Chapter scene="intro" chapter="Introduction" wide dark={isDark("astrolabe", "intro")}>
          <div className="prose prose--lead" data-prose dangerouslySetInnerHTML={{ __html: guide.intro }} />
        </Chapter>
      ) : null}

      {unlocked ? (
        guide.sections.flatMap((section, k) => {
          // One beat per unit. A sticky block (a heading, or a paragraph ending in ":") joins the block after it,
          // so it sits alone only when it ends the section. Splits fall only between top-level blocks, so a list,
          // table or pre stays whole.
          const units = chunkSection(section.html, { targetWords: 1, maxWords: 1, minTailWords: 0 });
          const beats = units.length ? units : [""];
          return beats.map((block, b) => (
            <Chapter
              key={`${section.id}-${b}`}
              id={b === 0 ? section.id : undefined}
              scene={scene(k)}
              chapter={section.title}
              wide
              dark={isDark("astrolabe", scene(k))}
            >
              {b === 0 ? (
                <>
                  <p className="eyebrow" data-reveal>
                    {pad(k + 1)} / {pad(guide.sections.length)}
                  </p>
                  <h2 className="chapter__title" data-split>
                    {section.title}
                  </h2>
                </>
              ) : null}
              {block ? <div className="prose" data-prose dangerouslySetInnerHTML={{ __html: block }} /> : null}
            </Chapter>
          ));
        })
      ) : (
        <Chapter scene="locked" chapter={guidesCopy.guide.lockedEyebrow} dark={isDark("astrolabe", "locked")}>
          <p className="eyebrow" data-reveal>
            {guidesCopy.guide.lockedEyebrow}
          </p>
          <h2 className="chapter__title" data-split>
            {guidesCopy.guide.lockedTitle}
          </h2>
          <p className="body-copy" data-reveal>
            {guidesCopy.guide.lockedBody}
          </p>
          <ol className="steps-list" data-reveal>
            {guide.sections.map((section, k) => (
              <li key={section.id}>
                <span className="steps-list__num">{pad(k + 1)}</span>
                {section.title}
              </li>
            ))}
          </ol>
          <div className="actions" data-reveal>
            <ButtonLink href={next} variant="light">
              {guidesCopy.unlock}
            </ButtonLink>
          </div>
        </Chapter>
      )}

      <Chapter scene="end" chapter={guidesCopy.guide.end} dark={isDark("astrolabe", "end")}>
        <p className="eyebrow" data-reveal>
          {guidesCopy.guide.end}
        </p>
        <h2 className="chapter__title" data-split>
          {guidesCopy.guide.endTitle}
        </h2>
        <p className="body-copy" data-reveal>
          {guidesCopy.guide.endBody}
        </p>
        <div className="actions" data-reveal>
          <ButtonLink href="/book" variant="light">
            Book a meeting
          </ButtonLink>
          <ButtonLink href={site.cta.primary.href} variant="ghost-light">
            {site.cta.primary.label}
          </ButtonLink>
        </div>
        <p className="back-link" data-reveal>
          <Link href="/guides" className="text-link">
            {guidesCopy.guide.back}
          </Link>
        </p>
      </Chapter>
      <Outro scene="end" />
    </SpinePage>
  );
}
