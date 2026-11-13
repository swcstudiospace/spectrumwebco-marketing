import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { GuideCard } from "@/components/GuideCard";
import { ListingGrid } from "@/components/listing/ListingGrid";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { guidesCopy } from "@/lib/content";
import { getGuides } from "@/lib/guides";
import { pageSlice, parsePage } from "@/lib/listing-pages";
import { isDark } from "@/lib/rigs/states";
import { pageMetadata } from "@/lib/seo";
import { currentUser } from "@/lib/supabase/server";

// Page 1 is the featured guide and the first page of the rest; the paged listing covers the rest.
const listed = () => getGuides().slice(1);

export function generateStaticParams() {
  const { pages } = pageSlice(listed(), 1);
  return Array.from({ length: pages - 1 }, (_, k) => ({ n: String(k + 2) }));
}

export async function generateMetadata(props: PageProps<"/guides/page/[n]">): Promise<Metadata> {
  const { n } = await props.params;
  const page = parsePage(n, pageSlice(listed(), 1).pages);
  if (page < 2 || String(page) !== n) return {};
  return pageMetadata({ ...guidesCopy.seo, title: `${guidesCopy.seo.title} — page ${page}`, path: `/guides/page/${page}` });
}

export default async function GuidesListingPage(props: PageProps<"/guides/page/[n]">) {
  const { n } = await props.params;
  const rest = listed();
  if (n === "1") permanentRedirect("/guides");
  const page = parsePage(n, pageSlice(rest, 1).pages);
  if (page < 2 || String(page) !== n) notFound();
  const user = await currentUser();
  const unlocked = Boolean(user);
  const { items, pages } = pageSlice(rest, page);
  const labels = [
    { key: "lamp", text: "Guide lighthouse" },
    { key: "featured", text: guidesCopy.all },
    { key: "tower", text: "Every guide" },
    { key: "door", text: unlocked ? "Unlocked" : guidesCopy.locked },
  ];

  return (
    <SpinePage rig="lighthouse" mode="Guide lighthouse" labels={labels} label={guidesCopy.title}>
      <IntroChapter scene="hero" chapter={guidesCopy.eyebrow} eyebrow={guidesCopy.eyebrow} title={`${guidesCopy.title} — page ${page}`}>
        <p className="lede" data-hero-item>
          {guidesCopy.intro}
        </p>
      </IntroChapter>

      <Chapter scene="all" chapter={guidesCopy.all} dark={isDark("lighthouse", "all")}>
        <p className="eyebrow" data-reveal>
          {guidesCopy.all}
        </p>
        <ListingGrid
          basePath="/guides"
          page={page}
          pages={pages}
          cards={items.map((guide) => (
            <GuideCard key={guide.slug} guide={guide} unlocked={unlocked} compact />
          ))}
        />
      </Chapter>
      <Outro scene="join" />
    </SpinePage>
  );
}
