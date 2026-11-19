import { ButtonLink } from "@/components/ButtonLink";
import { IntroChapter, SpinePage } from "@/components/Spine";
import { newsletterPage } from "@/lib/content";
import { isToken } from "@/lib/newsletter";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Unsubscribe from the newsletter",
  description: "Confirm that you want to stop receiving the Spectrum Web Co newsletter.",
  path: "/newsletter/unsubscribe/confirm",
  noindex: true,
});

const copy = {
  eyebrow: "Newsletter",
  title: "Stop the newsletter?",
  body: "Confirm and we’ll stop sending the newsletter to this address. You can subscribe again any time.",
  submit: "Unsubscribe",
  keep: "Keep my subscription",
};

const labels = [{ key: "tray", text: "Your inbox" }];

// The unsubscribe link lands here instead of opting out on GET, so a mail scanner that prefetches the link changes
// nothing. Only this form's POST unsubscribes.
export default async function UnsubscribeConfirmPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token: raw } = await props.searchParams;
  const token = typeof raw === "string" && isToken(raw) ? raw : null;

  return (
    <SpinePage rig="press" mode="Dispatch press" labels={labels} label="Unsubscribe from the Spectrum Web Co newsletter">
      <IntroChapter scene="hero" chapter={copy.eyebrow} eyebrow={copy.eyebrow} title={copy.title} cue={false}>
        {token ? (
          <>
            <p className="lede" data-hero-item>
              {copy.body}
            </p>
            <form className="actions" action={`/newsletter/unsubscribe?token=${encodeURIComponent(token)}&from=page`} method="post" data-hero-item>
              <button type="submit" className="btn btn--primary">
                <span className="btn__label">{copy.submit}</span>
              </button>
              <ButtonLink href="/newsletter" variant="secondary">
                {copy.keep}
              </ButtonLink>
            </form>
          </>
        ) : (
          <>
            <p className="notice" data-hero-item role="status">
              {newsletterPage.states.invalid}
            </p>
            <div className="actions" data-hero-item>
              <ButtonLink href="/newsletter">{newsletterPage.eyebrow}</ButtonLink>
            </div>
          </>
        )}
      </IntroChapter>
    </SpinePage>
  );
}
