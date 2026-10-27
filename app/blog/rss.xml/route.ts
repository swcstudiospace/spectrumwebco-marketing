import { getPosts } from "@/lib/blog";
import { blog, site } from "@/lib/content";
import { articleHtml, latest, rssResponse } from "@/lib/feed";

export const dynamic = "force-static";

export function GET() {
  const posts = getPosts();
  return rssResponse(
    {
      title: `${site.brand} — ${blog.eyebrow}`,
      path: "/blog",
      selfPath: "/blog/rss.xml",
      description: blog.intro,
      lastBuild: latest(posts.map((post) => post.modified)),
    },
    posts.map((post) => ({
      title: post.title,
      path: `/blog/${post.slug}`,
      published: post.published,
      description: post.description,
      creator: post.author,
      categories: post.tags,
      html: articleHtml({ lead: post.intro, sections: post.sections, faq: post.faq }),
    })),
  );
}
