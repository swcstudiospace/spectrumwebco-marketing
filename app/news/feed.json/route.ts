import { feedStory, getNewsWithMedia } from "@/lib/news";
import { must } from "@/lib/must";

export const dynamic = "force-static";
export const revalidate = 900;

// Every story's card fields, newest first, for the /news client feed (components/news/NewsFeed.tsx). Static and
// revalidated with the page, so the feed loads it once and renders, searches and filters every window from memory.
export async function GET() {
  const stories = await getNewsWithMedia();
  return Response.json(stories.map(({ item, media }) => feedStory(item, must(media, "news media").hero)));
}
