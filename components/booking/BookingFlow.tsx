"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AGENT } from "@/convex/lib/site";
import { booking, contact } from "@/lib/content";

type Slots = { slots: string[]; now: boolean; live: boolean };
type Result = { status: string; meetUrl: string; cardUrl: string; when: string; message: string; mode: "now" | "scheduled"; email: string };

const [consentLead, consentTail = ""] = booking.consent.includes("Privacy Policy")
  ? booking.consent.split("Privacy Policy")
  : [`${booking.consent} `];

const dayKey = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

export function BookingFlow() {
  const [data, setData] = useState<Slots | null>(null);
  const [mode, setMode] = useState<"now" | "scheduled">("scheduled");
  const [day, setDay] = useState<string>("");
  const [slot, setSlot] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/meetings/slots", { cache: "no-store" })
      .then((r) => r.json())
      .then((json: Slots) => {
        if (!alive) return;
        setData(json);
        if (json.slots[0]) setDay(dayKey(json.slots[0]));
      })
      .catch(() => alive && setData({ slots: [], now: false, live: false }));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (result) doneRef.current?.focus();
  }, [result]);

  const refresh = () =>
    fetch("/api/meetings/slots", { cache: "no-store" })
      .then((r) => r.json())
      .then((fresh: Slots) => setData(fresh))
      .catch(() => null);

  const days = useMemo(() => {
    const groups = new Map<string, string[]>();
    for (const s of data?.slots ?? []) {
      const k = dayKey(s);
      groups.set(k, [...(groups.get(k) ?? []), s]);
    }
    return Array.from(groups.entries()).slice(0, 10);
  }, [data]);

  const dayLabel = (iso: string) => new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short" }).format(new Date(iso));
  const timeLabel = (iso: string) => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(iso));
  const zone = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "Australia/Sydney";

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    if (mode === "scheduled" && !slot) {
      setError(booking.slot.later);
      return;
    }
    setBusy(true);
    setError("");
    const form = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...form, mode, starts_at: slot, timezone: zone, consent: form.consent ? "yes" : "", smsOptIn: form.smsOptIn === "on" }),
      });
      const json = (await res.json().catch(() => ({}))) as Partial<Result> & { ok?: boolean; reason?: string };
      if (!res.ok || json.ok === false) {
        setError(json.message ?? booking.states.failed);
        if (json.reason === "busy" || json.reason === "unavailable") {
          setMode("scheduled");
          refresh();
        } else if (res.status === 409) {
          setSlot("");
          refresh();
        }
        return;
      }
      setResult({
        status: json.status ?? "requested",
        meetUrl: json.meetUrl ?? "",
        cardUrl: json.cardUrl ?? "",
        when: json.when ?? "",
        message: json.message ?? "",
        mode,
        email: String(form.email ?? ""),
      });
    } catch {
      setError(booking.states.failed);
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    const live = result.mode === "now" && result.cardUrl;
    return (
      <div className="booking booking--done" data-reveal>
        <p className="eyebrow">{booking.confirm.eyebrow}</p>
        <h3 ref={doneRef} tabIndex={-1} className="booking__title">{result.cardUrl ? (live ? booking.states.joinNow : booking.confirm.title) : booking.states.pending}</h3>
        {result.cardUrl && !live ? <p className="booking__when">{result.when}</p> : null}
        {result.cardUrl ? (
          <p className="body-copy">
            {live ? booking.slot.nowNote : `We’ve emailed your video room link to ${result.email}.`} {booking.host.points[1]}.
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
    <form className="booking booking--bento form" onSubmit={submit} data-reveal>
      <div className="booking__bento">
        <fieldset className="booking__cell booking__cell--who">
          <legend className="booking__legend">{booking.details.eyebrow}</legend>
          <div className="form__row">
            <label className="field" htmlFor="book-name">
              <span className="field__label">{booking.fields.name}</span>
              <input id="book-name" className="field__input" name="name" required minLength={2} maxLength={120} autoComplete="name" />
            </label>
            <label className="field" htmlFor="book-email">
              <span className="field__label">{booking.fields.email}</span>
              <input id="book-email" className="field__input" type="email" name="email" required maxLength={200} autoComplete="email" />
            </label>
          </div>
          <div className="form__row">
            <label className="field" htmlFor="book-company">
              <span className="field__label">{booking.fields.company}</span>
              <input id="book-company" className="field__input" name="company" maxLength={120} autoComplete="organization" />
            </label>
            <label className="field" htmlFor="book-phone">
              <span className="field__label">{booking.fields.phone}</span>
              <input id="book-phone" className="field__input" type="tel" name="phone" maxLength={40} autoComplete="tel" />
            </label>
            <label className="form__consent" htmlFor="book-sms-optin" style={{ minHeight: 44 }}>
              <input id="book-sms-optin" type="checkbox" name="smsOptIn" />
              <span>
                {booking.states.smsOptIn.label}
                <span className="booking__hint" style={{ display: "block" }}>
                  {booking.states.smsOptIn.hint}
                </span>
              </span>
            </label>
          </div>
        </fieldset>

        <fieldset className="booking__cell booking__cell--topic">
          <legend className="booking__legend">What it’s about</legend>
          <label className="field" htmlFor="book-topic">
            <span className="field__label">{booking.fields.topic}</span>
            <select id="book-topic" className="field__input field__select" name="topic" defaultValue="ship">
              {contact.needs.map((n) => (
                <option key={n.value} value={n.value}>
                  {n.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field" htmlFor="book-notes">
            <span className="field__label">{booking.fields.notes}</span>
            <textarea id="book-notes" className="field__input field__textarea field__textarea--short" name="notes" rows={3} maxLength={2000} />
          </label>
        </fieldset>

        <fieldset className="booking__cell booking__cell--mode">
          <legend className="booking__legend">{booking.slot.eyebrow}</legend>
          <div className="booking__modes" role="group" aria-label={booking.slot.title}>
            <button type="button" aria-pressed={mode === "now"} className={mode === "now" ? "booking__mode is-on" : "booking__mode"} onClick={() => setMode("now")} disabled={!data?.now}>
              <span className="booking__mode-title">{booking.slot.now}</span>
              <span className="booking__mode-note">{data?.now ? booking.slot.nowNote : "Available once live booking is switched on"}</span>
            </button>
            <button type="button" aria-pressed={mode === "scheduled"} className={mode === "scheduled" ? "booking__mode is-on" : "booking__mode"} onClick={() => setMode("scheduled")}>
              <span className="booking__mode-title">{booking.slot.later}</span>
              <span className="booking__mode-note">30 minutes · Embedded video room</span>
            </button>
          </div>
        </fieldset>

        <fieldset className={mode === "scheduled" ? "booking__cell booking__cell--time" : "booking__cell booking__cell--time is-idle"}>
          <legend className="booking__legend">{mode === "scheduled" ? "Pick a time" : "Straight in"}</legend>
          {mode === "scheduled" ? (
            <div className="booking__picker">
              {!data ? (
                <p className="booking__hint">{booking.slot.loading}</p>
              ) : days.length ? (
                <>
                  <div className="booking__days" role="group" aria-label="Day">
                    {days.map(([k, list]) => (
                      <button key={k} type="button" aria-pressed={day === k} className={day === k ? "booking__day is-on" : "booking__day"} onClick={() => setDay(k)}>
                        {dayLabel(list[0])}
                      </button>
                    ))}
                  </div>
                  <div className="booking__times" role="group" aria-label="Time">
                    {(days.find(([k]) => k === day)?.[1] ?? []).map((s) => (
                      <button key={s} type="button" className={slot === s ? "booking__time is-on" : "booking__time"} onClick={() => setSlot(s)} aria-pressed={slot === s}>
                        {timeLabel(s)}
                      </button>
                    ))}
                  </div>
                  <p className="booking__hint">{booking.slot.zone}</p>
                </>
              ) : (
                <p className="booking__hint">{booking.slot.empty}</p>
              )}
              {data && !data.live ? <p className="booking__hint">{booking.offline}</p> : null}
            </div>
          ) : (
            <p className="booking__hint">{booking.slot.nowNote}</p>
          )}
        </fieldset>

        <div className="booking__cell booking__cell--send">
          <div className="booking__summary" aria-live="polite">
            <p className="booking__summary-label">Your call</p>
            <p className="booking__summary-value">
              {mode === "now" ? "Right now" : slot ? `${dayLabel(slot)} · ${timeLabel(slot)}` : "Choose a time above"}
            </p>
            <p className="booking__hint">Hosted by {AGENT}, our AI host. She joins the embedded video room on her own.</p>
          </div>
          <div className="booking__send">
            <label className="booking__consent" htmlFor="book-consent">
              <input id="book-consent" type="checkbox" name="consent" required />
              <span>
                {consentLead}
                <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-link">
                  Privacy Policy
                </a>
                {consentTail}
              </span>
            </label>
            <label className="field field--trap" aria-hidden="true">
              <span>Website</span>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>
            <div className="form__foot">
              <button type="submit" className="btn btn--primary" disabled={busy || (mode === "scheduled" && !slot)}>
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
