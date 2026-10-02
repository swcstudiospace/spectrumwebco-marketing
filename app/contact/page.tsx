import { ButtonLink } from "@/components/ButtonLink";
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
        <form
          className="form form--card"
          action="/api/contact"
          method="post"
          data-contact-form
          data-sending-text={contact.states.sending}
          data-sent-text={contact.states.sent}
          data-failed-text={contact.states.failed}
          data-reveal
        >
          <div className="form__row">
            <label className="field" htmlFor="contact-name">
              <span className="field__label">{contact.fields.name}</span>
              <input id="contact-name" className="field__input" type="text" name="name" autoComplete="name" maxLength={120} />
            </label>
            <label className="field" htmlFor="contact-email">
              <span className="field__label">{contact.fields.email}</span>
              <input id="contact-email" className="field__input" type="email" name="email" autoComplete="email" required maxLength={200} />
            </label>
          </div>
          <fieldset className="field contact-pref">
            <legend className="field__label">{contact.preferred.label}</legend>
            <div className="contact-pref__options">
              {contact.preferred.options.map((o) => (
                <label key={o.value} className="contact-pref__option">
                  <input type="radio" name="preferred" value={o.value} defaultChecked={o.value === "email"} />
                  <span>{o.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="field contact-pref__phone" htmlFor="contact-phone">
            <span className="field__label">{contact.preferred.phone}</span>
            <input id="contact-phone" className="field__input" type="tel" name="phone" autoComplete="tel" maxLength={40} placeholder="+61 4xx xxx xxx" />
            <span className="field__hint">{contact.preferred.phoneHint}</span>
          </label>
          <label className="field" htmlFor="contact-need">
            <span className="field__label">{contact.fields.need}</span>
            <select id="contact-need" className="field__input field__select" name="need" defaultValue="ship">
              {contact.needs.map((n) => (
                <option key={n.value} value={n.value}>
                  {n.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field" htmlFor="contact-message">
            <span className="field__label">{contact.fields.message}</span>
            <textarea id="contact-message" className="field__input field__textarea" name="message" rows={6} required maxLength={5000} />
          </label>
          <label className="field field--trap" aria-hidden="true">
            <span>Company website</span>
            <input type="text" name="company" tabIndex={-1} autoComplete="off" />
          </label>
          <div className="form__foot">
            <button type="submit" className="btn btn--primary">
              <span className="btn__label">{contact.submit}</span>
              <svg className="btn__arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <p className="form__status" data-form-status role="status" aria-live="polite" />
          </div>
        </form>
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
