import { getPost, getPosts } from "@/lib/blog";
import { formatDate } from "@/lib/dates";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";
import { must } from "@/lib/must";

export const alt = "A post from the Spectrum Web Co blog";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug) ?? must(getPosts()[0], "blog post");
  return ogImage({ eyebrow: `Blog · ${formatDate(post.date)}`, title: post.title, line: `By ${post.author} · ${post.minutes} min read` });
}
