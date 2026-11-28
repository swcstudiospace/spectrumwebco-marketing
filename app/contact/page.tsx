import { ButtonLink } from "@/components/ButtonLink";
import { ContactForm } from "@/components/contact/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { SocialLinks } from "@/components/SocialLinks";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { contact } from "@/lib/content";
import { isDark } from "@/lib/rigs/states";
import { ORG_ID, pageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ ...contact.seo, path: "/contact" });

export default function ContactPage() {
  return (
    <SpinePage
      rig="dish"
      mode="Listening"
      labels={[
        { key: "dish", text: "Signal dish" },
        { key: "inbox", text: "Your message" },
        { key: "archive", text: "Human reply" },
      ]}
      label="Talk to Spectrum Web Co"
    >
      <JsonLd
        data={pageSchema({
          type: "ContactPage",
          path: "/contact",
          name: contact.seo.title,
          description: contact.seo.description,
          trail: [{ name: "Contact", path: "/contact" }],
          extra: { about: { "@id": ORG_ID } },
        })}
      />
      <IntroChapter scene="hero" chapter="Talk to us" eyebrow="Contact" title={contact.title}>
        <p className="lede" data-hero-item>
          {contact.sub}
        </p>
      </IntroChapter>
      <Chapter scene="message" chapter="Message" wide>
        <ContactForm />
      </Chapter>
      <Chapter scene="book" id="book" chapter={contact.book.eyebrow} dark={isDark("dish", "book")}>
        <p className="eyebrow" data-reveal>
          {contact.book.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {contact.book.title}
        </h2>
        <p className="body-copy" data-reveal>
          {contact.book.body}
        </p>
        <div className="actions" data-reveal>
          <ButtonLink href={contact.book.cta.href} variant="light">
            {contact.book.cta.label}
          </ButtonLink>
        </div>
      </Chapter>
      <Chapter scene="x" chapter={contact.follow.eyebrow} dark={isDark("dish", "x")}>
        <p className="eyebrow" data-reveal>
          {contact.follow.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {contact.follow.title}
        </h2>
        <div data-reveal>
          <SocialLinks />
        </div>
      </Chapter>
      <Outro scene="x" />
    </SpinePage>
  );
}
