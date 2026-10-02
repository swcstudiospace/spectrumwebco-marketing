import { JsonLd } from "@/components/JsonLd";
import { NewsletterForm } from "@/components/NewsletterForm";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { newsletterPage } from "@/lib/content";
import { isDark } from "@/lib/rigs/states";
import { pageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ ...newsletterPage.seo, path: "/newsletter" });

const labels = [
  { key: "platen", text: "Pressed monthly" },
  { key: "rollers", text: "Written by the collective" },
  { key: "feed", text: "Double opt-in" },
  { key: "tray", text: "Your inbox" },
];

const notices: Record<string, string> = {
  confirmed: newsletterPage.states.confirmed,
  unsubscribed: newsletterPage.states.unsubscribed,
  invalid: newsletterPage.states.invalid,
  failed: newsletterPage.states.failed,
};

export default async function NewsletterPage(props: PageProps<"/newsletter">) {
  const params = await props.searchParams;
  const notice = typeof params.status === "string" ? notices[params.status] : undefined;

  return (
    <SpinePage rig="press" mode="Dispatch press" labels={labels} label="Spectrum Web Co newsletter">
      <JsonLd data={pageSchema({ path: "/newsletter", name: newsletterPage.seo.title, description: newsletterPage.seo.description, trail: [{ name: "Newsletter", path: "/newsletter" }] })} />
      <IntroChapter scene="hero" chapter={newsletterPage.eyebrow} eyebrow={newsletterPage.eyebrow} title={newsletterPage.title}>
        {notice ? (
          <p className="notice" data-hero-item role="status">
            {notice}
          </p>
        ) : null}
        <p className="lede" data-hero-item>
          {newsletterPage.intro}
        </p>
        <div data-hero-item>
          <NewsletterForm source="newsletter-hero" id="newsletter-hero" />
        </div>
      </IntroChapter>

      <Chapter scene="issue" chapter={newsletterPage.issue.eyebrow} dark={isDark("press", "issue")}>
        <p className="eyebrow" data-reveal>
          {newsletterPage.issue.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {newsletterPage.issue.title}
        </h2>
        <ul className="ticks ticks--spaced" data-reveal>
          {newsletterPage.issue.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="cadence" chapter={newsletterPage.cadence.eyebrow} dark={isDark("press", "cadence")}>
        <p className="eyebrow" data-reveal>
          {newsletterPage.cadence.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {newsletterPage.cadence.title}
        </h2>
        <p className="body-copy" data-reveal>
          {newsletterPage.cadence.body}
        </p>
      </Chapter>

      <Chapter scene="subscribe" chapter={newsletterPage.subscribe.eyebrow} dark={isDark("press", "subscribe")}>
        <p className="eyebrow" data-reveal>
          {newsletterPage.subscribe.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {newsletterPage.subscribe.title}
        </h2>
        <div data-reveal>
          <NewsletterForm source="newsletter-page" id="newsletter-page" />
        </div>
      </Chapter>

      <Chapter scene="promise" chapter={newsletterPage.promise.eyebrow} dark={isDark("press", "promise")}>
        <p className="eyebrow" data-reveal>
          {newsletterPage.promise.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {newsletterPage.promise.title}
        </h2>
        <p className="body-copy" data-reveal>
          {newsletterPage.promise.body}
        </p>
      </Chapter>
      <Outro scene="promise" />
    </SpinePage>
  );
}
