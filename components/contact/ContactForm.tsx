"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { contact } from "@/lib/content";
import { contactFields, contactSchema, issueMessage, type ContactValues } from "@/lib/forms";

// Contact form (TanStack). Same markup, ids and classes as the former
// server-rendered form so layout, focus order and the honeypot behaviour are
// unchanged; only submission moves from lib/motion/contact.ts into
// onSubmit. Client errors only improve focus/error association — the API
// route re-validates (invalid_fields) and still owns the outcome.
export function ContactForm() {
  const [status, setStatus] = useState<{ kind: "sent" | "failed"; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const formElementRef = useRef<HTMLFormElement>(null);
  const interestRef = useRef<string>("");

  const form = useForm({
    defaultValues: { name: "", email: "", phone: "", preferred: "email", need: "ship", message: "", company: "" } as ContactValues,
    validators: { onChange: contactSchema },
    onSubmit: async ({ value: values }) => {
      setSending(true);
      setStatus(null);
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(values),
        });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        const interest = interestRef.current;
        if (interest && Array.from(contact.needs).some((n) => n.value === interest)) {
          form.setFieldValue("need", interest);
        }
        setStatus({ kind: "sent", text: contact.states.sent });
      } catch {
        setStatus({ kind: "failed", text: contact.states.failed });
      } finally {
        setSending(false);
      }
    },
  });

  // ?interest=ship deep links pre-select the need, as the former motion
  // handler did on mount.
  useEffect(() => {
    const interest = new URLSearchParams(window.location.search).get("interest") ?? "";
    interestRef.current = interest;
    if (interest && Array.from(contact.needs).some((n) => n.value === interest)) {
      form.setFieldValue("need", interest);
    }
    // form is stable; this runs once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const errorOf = (field: {
    state: { meta: { isTouched: boolean; errors: readonly unknown[]; errorMap?: { onChange?: readonly unknown[]; onBlur?: readonly unknown[] } } };
  }): string | undefined => {
    if (!field.state.meta.isTouched && !submitAttempted) return undefined;
    return issueMessage(field.state.meta.errors[0] ?? field.state.meta.errorMap?.onChange?.[0] ?? field.state.meta.errorMap?.onBlur?.[0]);
  };

  return (
    <form
      ref={formElementRef}
      className="form form--card"
      data-reveal
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitAttempted(true);
        void form.handleSubmit().then(() => {
          formElementRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
        });
      }}
    >
      <div className="form__row">
        <form.Field name="name">
          {(field) => (
            <label className="field" htmlFor="contact-name">
              <span className="field__label">{contact.fields.name}</span>
              <input
                id="contact-name"
                className="field__input"
                type="text"
                name="name"
                autoComplete="name"
                maxLength={120}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </label>
          )}
        </form.Field>
        <form.Field name="email" validators={{ onBlur: contactFields.email, onChange: contactFields.email }}>
          {(field) => {
            const message = errorOf(field);
            return (
              <label className="field" htmlFor="contact-email">
                <span className="field__label">{contact.fields.email}</span>
                <input
                  id="contact-email"
                  className="field__input"
                  type="email"
                  name="email"
                  required
                  maxLength={200}
                  autoComplete="email"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  aria-invalid={message ? true : undefined}
                  aria-describedby={message ? "contact-email-error" : undefined}
                />
                {message ? <span className="field__hint" id="contact-email-error" role="alert">{message}</span> : null}
              </label>
            );
          }}
        </form.Field>
      </div>
      <form.Field name="preferred">
        {(field) => (
          <fieldset className="field contact-pref">
            <legend className="field__label">{contact.preferred.label}</legend>
            <div className="contact-pref__options">
              {contact.preferred.options.map((o) => (
                <label key={o.value} className="contact-pref__option">
                  <input
                    type="radio"
                    name="preferred"
                    value={o.value}
                    checked={field.state.value === o.value}
                    onChange={() => field.handleChange(o.value as ContactValues["preferred"])}
                    onBlur={field.handleBlur}
                  />
                  <span>{o.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </form.Field>
      <form.Field name="phone" validators={{ onBlur: contactFields.phone, onChange: contactFields.phone }}>
        {(field) => (
          <label className="field contact-pref__phone" htmlFor="contact-phone">
            <span className="field__label">{contact.preferred.phone}</span>
            <input
              id="contact-phone"
              className="field__input"
              type="tel"
              name="phone"
              autoComplete="tel"
              maxLength={40}
              placeholder="+61 4xx xxx xxx"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
            <span className="field__hint">{contact.preferred.phoneHint}</span>
          </label>
        )}
      </form.Field>
      <form.Field name="need">
        {(field) => (
          <label className="field" htmlFor="contact-need">
            <span className="field__label">{contact.fields.need}</span>
            <select id="contact-need" className="field__input field__select" name="need" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur}>
              {contact.needs.map((n) => (
                <option key={n.value} value={n.value}>
                  {n.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </form.Field>
      <form.Field name="message" validators={{ onBlur: contactFields.message, onChange: contactFields.message }}>
        {(field) => {
          const message = errorOf(field);
          return (
            <label className="field" htmlFor="contact-message">
              <span className="field__label">{contact.fields.message}</span>
              <textarea
                id="contact-message"
                className="field__input field__textarea"
                name="message"
                rows={6}
                required
                maxLength={5000}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                aria-invalid={message ? true : undefined}
                aria-describedby={message ? "contact-message-error" : undefined}
              />
              {message ? <span className="field__hint" id="contact-message-error" role="alert">{message}</span> : null}
            </label>
          );
        }}
      </form.Field>
      <form.Field name="company">
        {(field) => (
          <label className="field field--trap" aria-hidden="true">
            <span>Company website</span>
            <input type="text" name="company" tabIndex={-1} autoComplete="off" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} />
          </label>
        )}
      </form.Field>
      <div className="form__foot">
        <button type="submit" className="btn btn--primary" disabled={sending}>
          <span className="btn__label">{sending ? contact.states.sending : contact.submit}</span>
          <svg className="btn__arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <p className="form__status" data-state={status?.kind} role="status" aria-live="polite">
          {status?.text ?? ""}
        </p>
      </div>
    </form>
  );
}
