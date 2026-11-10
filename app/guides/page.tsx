import { Fragment } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { GuideCard } from "@/components/GuideCard";
import { JsonLd } from "@/components/JsonLd";
import { Breather, Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { guidesCopy, site } from "@/lib/content";
import { getGuides } from "@/lib/guides";
import { breatherGroups } from "@/lib/listing-breathers";
import { isDark } from "@/lib/rigs/states";
import { listingWindowScene } from "@/lib/rigs/states/listing-windows";
import { pageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { currentUser } from "@/lib/supabase/server";

export const metadata = pageMetadata({ ...guidesCopy.seo, path: "/guides" });

export default async function GuidesPage() {
  const user = await currentUser();
  const unlocked = Boolean(user);
  const [featured, ...rest] = getGuides();
  const labels = [
    { key: "lamp", text: "Guide lighthouse" },
    { key: "featured", text: featured ? featured.title : guidesCopy.featured },
    { key: "tower", text: "Every guide" },
    { key: "door", text: unlocked ? "Unlocked" : guidesCopy.locked },
  ];

  return (
    <SpinePage rig="lighthouse" mode="Guide lighthouse" labels={labels} label={guidesCopy.title}>
      <JsonLd
        data={pageSchema({
          type: "CollectionPage",
          path: "/guides",
          name: guidesCopy.seo.title,
          description: guidesCopy.seo.description,
          trail: [{ name: "Guides", path: "/guides" }],
          extra: {
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [featured, ...rest].filter((g) => g !== undefined).map((g, n) => ({
                "@type": "ListItem",
                position: n + 1,
                name: g.title,
                url: new URL(`/guides/${g.slug}`, site.url).toString(),
              })),
            },
          },
        })}
      />
      <IntroChapter scene="hero" chapter={guidesCopy.eyebrow} eyebrow={guidesCopy.eyebrow} title={guidesCopy.title}>
        <p className="lede" data-hero-item>
          {guidesCopy.intro}
        </p>
        <div className="actions" data-hero-item>
          {unlocked ? (
            <ButtonLink href="/account">Your console</ButtonLink>
          ) : (
            <ButtonLink href={guidesCopy.join.cta.href}>{guidesCopy.join.cta.label}</ButtonLink>
          )}
        </div>
      </IntroChapter>

      {featured ? (
        <Chapter scene="featured" chapter={guidesCopy.featured} dark={isDark("lighthouse", "featured")}>
          <p className="eyebrow" data-reveal>
            {guidesCopy.featured}
          </p>
          <GuideCard guide={featured} unlocked={unlocked} />
        </Chapter>
      ) : null}

      {rest.length ? (
        breatherGroups(rest).map((group, g, groups) => {
          const scene = listingWindowScene("all", 2 * g);
          return (
            <Fragment key={group.map((guide) => guide.slug).join("|")}>
              <Chapter scene={scene} chapter={guidesCopy.all} dark={isDark("lighthouse", scene)}>
                {g === 0 ? (
                  <p className="eyebrow" data-reveal>
                    {guidesCopy.all}
                  </p>
                ) : null}
                <div className="post-list">
                  {group.map((guide) => (
                    <GuideCard key={guide.slug} guide={guide} unlocked={unlocked} compact />
                  ))}
                </div>
              </Chapter>
              {g < groups.length - 1 ? <Breather scene={listingWindowScene("all", 2 * g + 1)} /> : null}
            </Fragment>
          );
        })
      ) : null}

      <Chapter scene="access" chapter={guidesCopy.access.eyebrow} dark={isDark("lighthouse", "access")}>
        <p className="eyebrow" data-reveal>
          {guidesCopy.access.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {guidesCopy.access.title}
        </h2>
        <p className="body-copy" data-reveal>
          {guidesCopy.access.body}
        </p>
        <ul className="tick-blocks" data-reveal>
          {guidesCopy.access.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="join" chapter={guidesCopy.join.eyebrow} dark={isDark("lighthouse", "join")}>
        <p className="eyebrow" data-reveal>
          {guidesCopy.join.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {unlocked ? "You’re in." : guidesCopy.join.title}
        </h2>
        <p className="body-copy" data-reveal>
          {unlocked ? "Every guide is unlocked on your account." : guidesCopy.join.body}
        </p>
        <div className="actions" data-reveal>
          {unlocked ? (
            <ButtonLink href="/account" variant="light">
              Open your console
            </ButtonLink>
          ) : (
            <ButtonLink href={guidesCopy.join.cta.href} variant="light">
              {guidesCopy.join.cta.label}
            </ButtonLink>
          )}
        </div>
      </Chapter>
      <Outro scene="join" />
    </SpinePage>
  );
}
