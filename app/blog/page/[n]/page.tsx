import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ListingGrid } from "@/components/listing/ListingGrid";
import { PostCard } from "@/components/PostCard";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { getPosts } from "@/lib/blog";
import { blog } from "@/lib/content";
import { pageSlice, parsePage } from "@/lib/listing-pages";
import { pageMetadata, sectionTrail, trailItems } from "@/lib/seo";
import { blogSchema } from "@/lib/schema";

export function generateStaticParams() {
  const { pages } = pageSlice(getPosts().slice(1), 1);
  return Array.from({ length: pages - 1 }, (_, k) => ({ n: String(k + 2) }));
}

export async function generateMetadata(props: PageProps<"/blog/page/[n]">): Promise<Metadata> {
  const { n } = await props.params;
  const page = parsePage(n, pageSlice(getPosts().slice(1), 1).pages);
  if (page < 2 || String(page) !== n) return {};
  return pageMetadata({ ...blog.seo, title: `${blog.seo.title} — page ${page}`, path: `/blog/page/${page}` });
}

export default async function BlogListingPage(props: PageProps<"/blog/page/[n]">) {
  const { n } = await props.params;
  const posts = getPosts();
  const archive = posts.slice(1);
  if (n === "1") permanentRedirect("/blog");
  const page = parsePage(n, pageSlice(archive, 1).pages);
  if (page < 2 || String(page) !== n) notFound();
  const { items, pages } = pageSlice(archive, page);
  const labels = [
    { key: "stacks", text: "The stacks" },
    { key: "latest", text: blog.archive },
    { key: "catalog", text: "Topic index" },
  ];

  return (
    <SpinePage rig="library" mode="Library" labels={labels} label="Spectrum Web Co blog">
      <JsonLd data={blogSchema(posts, `/blog/page/${page}`)} />
      <IntroChapter scene="hero" chapter={blog.eyebrow} eyebrow={blog.eyebrow} title={`${blog.title} — page ${page}`}>
        <p className="lede" data-hero-item>
          {blog.intro}
        </p>
        <Breadcrumbs items={trailItems(sectionTrail("blog"))} />
      </IntroChapter>

      <ListingGrid
        basePath="/blog"
        page={page}
        pages={pages}
        scene="archive"
        chapter={blog.archive}
        intro={
          <p className="eyebrow" data-reveal>
            {blog.archive}
          </p>
        }
        cards={items.map((post) => (
          <PostCard key={post.slug} post={post} compact />
        ))}
      />
      <Outro scene="follow" />
    </SpinePage>
  );
}
