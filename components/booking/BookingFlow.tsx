"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { useCreateStore, useSelector } from "@tanstack/react-store";
import { AGENT } from "@/convex/lib/site";
import { booking, contact } from "@/lib/content";
import {
  bookingDays, canSubmitBooking, initialBookingInventory, loadBookingAvailability, reduceBookingInventory,
  type BookingInventoryAction,
} from "@/lib/booking-availability";
import { bookingFields, bookingSchema, issueMessage } from "@/lib/forms";
import { must } from "@/lib/must";
type Result = { status: string; cardUrl: string; when: string; message: string; mode: "now" | "scheduled"; email: string; emailed: boolean };

const [consentLead, consentTail = ""] = booking.consent.includes("Privacy Policy")
  ? booking.consent.split("Privacy Policy")
  : [`${booking.consent} `];

function readBookingResult(value: unknown) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error("Invalid booking response");
  return {
    ok: "ok" in value && typeof value.ok === "boolean" ? value.ok : undefined,
    reason: "reason" in value && typeof value.reason === "string" ? value.reason : undefined,
    status: "status" in value && typeof value.status === "string" ? value.status : undefined,
    cardUrl: "cardUrl" in value && typeof value.cardUrl === "string" ? value.cardUrl : undefined,
    when: "when" in value && typeof value.when === "string" ? value.when : undefined,
    message: "message" in value && typeof value.message === "string" ? value.message : undefined,
    // EC-23: absent on older replies (treated as sent); false only when
    // the route reports the visitor mail leg did not go through.
    emailed: "emailed" in value && typeof value.emailed === "boolean" ? value.emailed : undefined,
  };
}

export function BookingFlow() {
  // Store (alpha 0.11.4) replaces useState for booking availability: state updates
  // are synchronous and shared without prop drilling. Alpha churn note: if
  // @tanstack/react-store is blocked by policy, fall back to context + reducer
  // (reduceBookingInventory in lib/booking-availability.ts is store-free, so the
  // fallback only swaps this read/write pair). Devtools: the dev-only
  // @tanstack/react-devtools package is never imported here, so it adds no
  // production bundle.
  const inventoryStore = useCreateStore(initialBookingInventory);
  const inventory = useSelector(inventoryStore, (state) => state);
  const [busy, setBusy] = useState(false);
  const submittingRef = useRef(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const pickerRef = useRef<HTMLFieldSetElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const displacedFocusRef = useRef<HTMLElement | null>(null);
  const availabilityRequestRef = useRef<AbortController | null>(null);
  const bookingRequestRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(false);

  const updateInventory = useCallback((action: BookingInventoryAction) => {
    inventoryStore.setState((prev) => reduceBookingInventory(prev, action));
  }, [inventoryStore]);

  const refresh = useCallback(async () => {
    if (!mountedRef.current || availabilityRequestRef.current) return;
    const controller = new AbortController();
    availabilityRequestRef.current = controller;
    // Store read (not reactive): request numbering is synchronous, like the
    // ref it replaces, so it stays out of the dependency array — reacting to
    // it would refetch availability on every request.
    const request = inventoryStore.state.request + 1;
    const focused = document.activeElement;
    displacedFocusRef.current = focused instanceof HTMLElement && pickerRef.current?.contains(focused) ? focused : null;
    updateInventory({ type: "loading", request });
    try {
      const data = await loadBookingAvailability(controller.signal);
      if (!mountedRef.current || controller.signal.aborted || availabilityRequestRef.current !== controller) return;
      const focused = document.activeElement;
      if (focused !== document.body) {
        displacedFocusRef.current = focused instanceof HTMLElement && pickerRef.current?.contains(focused) ? focused : null;
      }
      updateInventory({ type: "loaded", request, data });
    } catch {
      if (!mountedRef.current || controller.signal.aborted || availabilityRequestRef.current !== controller) return;
      updateInventory({ type: "failed", request });
    } finally {
      if (availabilityRequestRef.current === controller) availabilityRequestRef.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- see Store read note above
  }, [updateInventory]);

  useEffect(() => {
    mountedRef.current = true;
    void refresh();
    return () => {
      mountedRef.current = false;
      availabilityRequestRef.current?.abort();
      availabilityRequestRef.current = null;
      bookingRequestRef.current?.abort();
      bookingRequestRef.current = null;
    };
  }, [refresh]);

  useEffect(() => {
    if (result) doneRef.current?.focus();
  }, [result]);

  useEffect(() => {
    if (inventory.phase === "loading") return;
    const displaced = displacedFocusRef.current;
    displacedFocusRef.current = null;
    if (displaced && document.activeElement === document.body) {
      const dayButton = pickerRef.current?.querySelector<HTMLButtonElement>('.booking__day[aria-pressed="true"]');
      (displaced.isConnected ? displaced : dayButton ?? statusRef.current)?.focus();
    }
  }, [inventory]);

  const { data, mode, day, slot, phase } = inventory;
  const days = useMemo(() => bookingDays(data), [data]);
  const available = phase === "ready";
  const availabilityMessage = phase === "loading"
    ? "Checking availability…"
    : phase === "error"
      ? "Availability could not be checked. Retry to see current times."
      : !days.length
        ? inventory.notice === "now-unavailable" ? "Start now is unavailable. No scheduled times are open." : "No scheduled times are open."
        : inventory.notice === "choose-time"
          ? "Your selected time is no longer available; choose another time."
          : inventory.notice === "now-unavailable"
            ? "Start now is unavailable; choose a scheduled time."
            : inventory.notice === "checked" ? "Availability checked." : "";

  const dayLabel = (iso: string) => new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short" }).format(new Date(iso));
  const timeLabel = (iso: string) => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(iso));
  const zone = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "Australia/Sydney";

  // Form (TanStack) keeps the Zod schemas in lib/forms.ts as the field
  // validators; the API route re-validates, so client errors only improve
  // focus/error association. The time picker stays Store-driven (buttons, not
  // form fields) so displaced-focus restore is untouched.
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const formElementRef = useRef<HTMLFormElement>(null);
  const form = useForm({
    defaultValues: { name: "", email: "", company: "", phone: "", topic: "ship", notes: "", website: "", smsOptIn: false, consent: false },
    validators: { onChange: bookingSchema },
    onSubmit: async ({ value: values }) => {
      if (submittingRef.current) return;
      const current = inventoryStore.state;
      if (!canSubmitBooking(current)) {
        setError(current.phase !== "ready" ? "Check availability before booking." : booking.slot.later);
        pickerRef.current?.focus();
        return;
      }
      submittingRef.current = true;
      setBusy(true);
      setError("");
      const controller = new AbortController();
      bookingRequestRef.current = controller;
      try {
        const res = await fetch("/api/meetings", {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ ...values, mode: current.mode, starts_at: current.slot, timezone: zone, consent: values.consent ? "yes" : "", smsOptIn: values.smsOptIn }),
        });
        if (!res.ok) {
          let message = res.status === 409 ? booking.states.taken : booking.states.failed;
          let reason: string | undefined;
          try {
            const json = readBookingResult(await res.json());
            message = json.message?.trim() || message;
            reason = json.reason;
          } catch {
            // Error bodies are optional; HTTP status still owns conflict recovery.
          }
          if (!mountedRef.current || controller.signal.aborted || bookingRequestRef.current !== controller) return;
          setError(message);
          updateInventory({ type: "rejected", reason, status: res.status });
          if (reason === "busy" || reason === "unavailable" || res.status === 409) {
            void refresh();
          }
          return;
        }
        const payload: unknown = await res.json();
        const json = readBookingResult(payload);
        if (!mountedRef.current || controller.signal.aborted || bookingRequestRef.current !== controller) return;
        if (json.ok === false) {
          setError(json.message?.trim() || booking.states.failed);
          updateInventory({ type: "rejected", reason: json.reason, status: res.status });
          if (json.reason === "busy" || json.reason === "unavailable") {
            void refresh();
          }
          return;
        }
        setResult({
          status: json.status ?? "requested",
          cardUrl: json.cardUrl ?? "",
          when: json.when ?? "",
          message: json.message ?? "",
          mode: current.mode,
          email: values.email,
          emailed: json.emailed ?? true,
        });
      } catch {
        if (mountedRef.current && !controller.signal.aborted && bookingRequestRef.current === controller) setError(booking.states.failed);
      } finally {
        if (bookingRequestRef.current === controller) {
          bookingRequestRef.current = null;
          submittingRef.current = false;
          if (mountedRef.current) setBusy(false);
        }
      }
    },
  });

  if (result) {
    const live = result.mode === "now" && result.cardUrl;
    return (
      <div className="booking booking--done" data-reveal>
        <p className="eyebrow">{booking.confirm.eyebrow}</p>
        <h3 ref={doneRef} tabIndex={-1} className="booking__title">{result.cardUrl ? (live ? booking.states.joinNow : booking.confirm.title) : booking.states.pending}</h3>
        {result.cardUrl && !live ? <p className="booking__when">{result.when}</p> : null}
        {result.cardUrl ? (
          <p className="body-copy">
            {live ? booking.slot.nowNote : result.emailed ? `We’ve emailed your video room link to ${result.email}.` : "Your booking is confirmed. We couldn’t email your invitation — use the link below to join."} {booking.host.points[1]}.
          </p>
        ) : null}
        {result.cardUrl ? (
          <div className="actions">
            <a href={result.cardUrl} className="btn btn--primary">
              <span className="btn__label">{booking.states.joinNow}</span>
              <svg className="btn__arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <form
      ref={formElementRef}
      className="booking booking--bento form"
      data-reveal
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitAttempted(true);
        // handleSubmit validates first; an invalid submit then focuses the
        // first field marked invalid, instead of the browser's default bubble.
        void form.handleSubmit().then(() => {
          formElementRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
        });
      }}
    >
      <div className="booking__bento">
        <fieldset className="booking__cell booking__cell--who">
          <legend className="booking__legend">{booking.details.eyebrow}</legend>
          <div className="form__row">
            <form.Field name="name" validators={{ onBlur: bookingFields.name, onChange: bookingFields.name }}>
              {(field) => {
                const message = field.state.meta.isTouched || submitAttempted ? issueMessage(field.state.meta.errors[0] ?? field.state.meta.errorMap?.onChange?.[0] ?? field.state.meta.errorMap?.onBlur?.[0]) : undefined;
                return (
                  <label className="field" htmlFor="book-name">
                    <span className="field__label">{booking.fields.name}</span>
                    <input
                      id="book-name"
                      className="field__input"
                      name="name"
                      required
                      minLength={2}
                      maxLength={120}
                      autoComplete="name"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      aria-invalid={message ? true : undefined}
                      aria-describedby={message ? "book-name-error" : undefined}
                    />
                    {message ? <span className="booking__hint" id="book-name-error" role="alert" style={{ display: "block", color: "#b3261e" }}>{message}</span> : null}
                  </label>
                );
              }}
            </form.Field>
            <form.Field name="email" validators={{ onBlur: bookingFields.email, onChange: bookingFields.email }}>
              {(field) => {
                const message = field.state.meta.isTouched || submitAttempted ? issueMessage(field.state.meta.errors[0] ?? field.state.meta.errorMap?.onChange?.[0] ?? field.state.meta.errorMap?.onBlur?.[0]) : undefined;
                return (
                  <label className="field" htmlFor="book-email">
                    <span className="field__label">{booking.fields.email}</span>
                    <input
                      id="book-email"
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
                      aria-describedby={message ? "book-email-error" : undefined}
                    />
                    {message ? <span className="booking__hint" id="book-email-error" role="alert" style={{ display: "block", color: "#b3261e" }}>{message}</span> : null}
                  </label>
                );
              }}
            </form.Field>
          </div>
          <div className="form__row">
            <form.Field name="company">
              {(field) => (
                <label className="field" htmlFor="book-company">
                  <span className="field__label">{booking.fields.company}</span>
                  <input id="book-company" className="field__input" name="company" maxLength={120} autoComplete="organization" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} />
                </label>
              )}
            </form.Field>
            <form.Field name="phone" validators={{ onBlur: bookingFields.phone, onChange: bookingFields.phone }}>
              {(field) => {
                const message = field.state.meta.isTouched || submitAttempted ? issueMessage(field.state.meta.errors[0] ?? field.state.meta.errorMap?.onChange?.[0] ?? field.state.meta.errorMap?.onBlur?.[0]) : undefined;
                return (
                  <label className="field" htmlFor="book-phone">
                    <span className="field__label">{booking.fields.phone}</span>
                    <input
                      id="book-phone"
                      className="field__input"
                      type="tel"
                      name="phone"
                      maxLength={40}
                      autoComplete="tel"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      aria-invalid={message ? true : undefined}
                      aria-describedby={message ? "book-phone-error" : undefined}
                    />
                    {message ? <span className="booking__hint" id="book-phone-error" role="alert" style={{ display: "block", color: "#b3261e" }}>{message}</span> : null}
                  </label>
                );
              }}
            </form.Field>
            <form.Field name="smsOptIn">
              {(field) => (
                <label className="form__consent" htmlFor="book-sms-optin" style={{ minHeight: 44 }}>
                  <input
                    id="book-sms-optin"
                    type="checkbox"
                    name="smsOptIn"
                    aria-labelledby="book-sms-optin-label"
                    aria-describedby="book-sms-optin-hint"
                    checked={field.state.value}
                    onChange={(e) => field.handleChange(e.target.checked)}
                    onBlur={field.handleBlur}
                  />
                  <span>
                    <span id="book-sms-optin-label">{booking.states.smsOptIn.label}</span>
                    <span className="booking__hint" id="book-sms-optin-hint" style={{ display: "block" }}>
                      {booking.states.smsOptIn.hint}
                    </span>
                  </span>
                </label>
              )}
            </form.Field>
          </div>
        </fieldset>

        <fieldset className="booking__cell booking__cell--topic">
          <legend className="booking__legend">What it’s about</legend>
          <form.Field name="topic">
            {(field) => (
              <label className="field" htmlFor="book-topic">
                <span className="field__label">{booking.fields.topic}</span>
                <select id="book-topic" className="field__input field__select" name="topic" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur}>
                  {contact.needs.map((n) => (
                    <option key={n.value} value={n.value}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </form.Field>
          <form.Field name="notes">
            {(field) => (
              <label className="field" htmlFor="book-notes">
                <span className="field__label">{booking.fields.notes}</span>
                <textarea id="book-notes" className="field__input field__textarea field__textarea--short" name="notes" rows={3} maxLength={2000} value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} />
              </label>
            )}
          </form.Field>
        </fieldset>

        <fieldset className="booking__cell booking__cell--mode">
          <legend className="booking__legend">{booking.slot.eyebrow}</legend>
          <div className="booking__modes" role="group" aria-label={booking.slot.title}>
            <button type="button" aria-pressed={mode === "now"} className={mode === "now" ? "booking__mode is-on" : "booking__mode"} onClick={() => updateInventory({ type: "mode", mode: "now" })} disabled={busy || !available || !data?.now}>
              <span className="booking__mode-title">{booking.slot.now}</span>
              <span className="booking__mode-note">{!available ? "Availability not yet confirmed" : data?.now ? booking.slot.nowNote : data?.live ? "Start now is not currently available" : "Available once live booking is switched on"}</span>
            </button>
            <button type="button" aria-pressed={mode === "scheduled"} className={mode === "scheduled" ? "booking__mode is-on" : "booking__mode"} onClick={() => updateInventory({ type: "mode", mode: "scheduled" })} disabled={busy || !available}>
              <span className="booking__mode-title">{booking.slot.later}</span>
              <span className="booking__mode-note">30 minutes · Embedded video room</span>
            </button>
          </div>
        </fieldset>

        <fieldset ref={pickerRef} tabIndex={-1} aria-describedby="book-availability-status" className={mode === "scheduled" ? "booking__cell booking__cell--time" : "booking__cell booking__cell--time is-idle"}>
          <legend className="booking__legend">{mode === "scheduled" ? "Pick a time" : "Straight in"}</legend>
          <p ref={statusRef} id="book-availability-status" className="booking__hint" role="status" aria-live="polite" aria-atomic="true" tabIndex={-1}>
            {availabilityMessage}
          </p>
          {phase === "error" || (phase === "loading" && inventory.request > 1) ? (
            <button type="button" className="btn btn--secondary" style={{ minHeight: 44 }} onClick={() => void refresh()} disabled={busy || phase === "loading"}>
              <span className="btn__label">{phase === "loading" ? "Checking availability…" : "Retry availability"}</span>
            </button>
          ) : null}
          {mode === "scheduled" ? (
            <div className="booking__picker" aria-busy={phase === "loading"}>
              {days.length ? (
                <>
                  <div className="booking__days" role="group" aria-label="Day">
                    {days.map(([k, list]) => (
                      <button key={k} type="button" aria-pressed={day === k} className={day === k ? "booking__day is-on" : "booking__day"} onClick={() => updateInventory({ type: "day", day: k })} disabled={busy || !available} style={{ minHeight: 44 }} onFocus={(event) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })}>
                        {dayLabel(must(list[0], "day slot"))}
                      </button>
                    ))}
                  </div>
                  <div className="booking__times" role="group" aria-label="Time">
                    {(days.find(([k]) => k === day)?.[1] ?? []).map((s) => (
                      <button key={s} type="button" className={slot === s ? "booking__time is-on" : "booking__time"} onClick={() => updateInventory({ type: "slot", slot: s })} aria-pressed={slot === s} disabled={busy || !available} style={{ minHeight: 44 }}>
                        {timeLabel(s)}
                      </button>
                    ))}
                  </div>
                  <p className="booking__hint">{booking.slot.zone}</p>
                </>
              ) : available ? (
                <p className="booking__hint">{booking.slot.empty}</p>
              ) : null}
              {available && data && !data.live ? <p className="booking__hint">{booking.offline}</p> : null}
            </div>
          ) : available ? (
            <p className="booking__hint">{booking.slot.nowNote}</p>
          ) : null}
        </fieldset>

        <div className="booking__cell booking__cell--send">
          <div className="booking__summary">
            <p className="booking__summary-label">Your call</p>
            <p className="booking__summary-value">
              {!available
                ? mode === "now" ? "Start now availability unconfirmed"
                  : slot ? `${dayLabel(slot)} · ${timeLabel(slot)} (availability unconfirmed)` : "Availability not yet confirmed"
                : mode === "now" ? "Right now" : slot ? `${dayLabel(slot)} · ${timeLabel(slot)}` : "Choose a time above"}
            </p>
            <p className="booking__hint">Hosted by {AGENT}. She joins the embedded video room on her own.</p>
          </div>
          <div className="booking__send">
            <form.Field name="consent" validators={{ onBlur: bookingFields.consent, onChange: bookingFields.consent }}>
              {(field) => {
                const message = field.state.meta.isTouched || submitAttempted ? issueMessage(field.state.meta.errors[0] ?? field.state.meta.errorMap?.onChange?.[0] ?? field.state.meta.errorMap?.onBlur?.[0]) : undefined;
                return (
                  <label className="booking__consent" htmlFor="book-consent">
                    <input
                      id="book-consent"
                      type="checkbox"
                      name="consent"
                      required
                      checked={field.state.value}
                      onChange={(e) => field.handleChange(e.target.checked)}
                      onBlur={field.handleBlur}
                      aria-invalid={message ? true : undefined}
                      aria-describedby={message ? "book-consent-error" : undefined}
                    />
                    <span>
                      {consentLead}
                      <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-link">
                        Privacy Policy
                      </a>
                      {consentTail}
                      {message ? <span className="booking__hint" id="book-consent-error" role="alert" style={{ display: "block", color: "#b3261e" }}>{message}</span> : null}
                    </span>
                  </label>
                );
              }}
            </form.Field>
            <form.Field name="website">
              {(field) => (
                <label className="field field--trap" aria-hidden="true">
                  <span>Website</span>
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} />
                </label>
              )}
            </form.Field>
            <div className="form__foot">
              <button type="submit" className="btn btn--primary" disabled={busy || !canSubmitBooking(inventory)}>
                <span className="btn__label">{busy ? booking.states.booking : mode === "now" ? booking.submit.now : booking.submit.later}</span>
                <svg className="btn__arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <p className="form__status" data-state={error ? "failed" : undefined} role="status" aria-live="polite">
                {error}
              </p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
