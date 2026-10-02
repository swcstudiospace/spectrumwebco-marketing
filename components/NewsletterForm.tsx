import { newsletterPage } from "@/lib/content";

type NewsletterFormProps = {
  source: string;
  compact?: boolean;
  id?: string;
};

export function NewsletterForm({ source, compact, id = `newsletter-${source}` }: NewsletterFormProps) {
  const { form, states } = newsletterPage;
  return (
    <form
      className={compact ? "newsletter-form newsletter-form--compact" : "newsletter-form"}
      action="/api/newsletter"
      method="post"
      data-ajax-form
      data-sending-text={states.sending}
      data-failed-text={states.failed}
    >
      <label className="visually-hidden" htmlFor={id}>
        {form.label}
      </label>
      <input id={id} className="field__input newsletter-form__input" type="email" name="email" autoComplete="email" required maxLength={200} placeholder={form.placeholder} />
      <input type="hidden" name="source" value={source} />
      <label className="field field--trap" aria-hidden="true">
        <span>Company website</span>
        <input type="text" name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <button type="submit" className={compact ? "btn btn--primary btn--sm" : "btn btn--primary"}>
        <span className="btn__label">{form.submit}</span>
        <svg className="btn__arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <p className="form__status newsletter-form__status" data-form-status role="status" aria-live="polite" />
    </form>
  );
}
