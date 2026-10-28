"use client";

import type { FormEvent } from "react";
import { failure, fromSupabaseError } from "@/lib/auth/core/errors";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";
import { auth } from "@/lib/content";
import { auMobile } from "@/lib/phone";
import { browserSupabase } from "@/lib/supabase/browser";

function e164(value: string) {
  const n = auMobile(value);
  return n ? `+${n}` : "";
}

// The number and the "code sent" step live in SignIn so they survive closing and reopening the panel.
export function PhonePanel({
  flow,
  next,
  phone,
  onPhone,
  codeSent,
  onCodeSent,
}: {
  flow: AuthFlow;
  next: string;
  phone: string;
  onPhone: (value: string) => void;
  codeSent: boolean;
  onCodeSent: () => void;
}) {
  const sendCode = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const to = e164(phone);
    if (!to) {
      flow.fail(failure("invalid_phone", "phone"));
      return;
    }
    if (!flow.begin("phone")) return;
    try {
      const { error } = await browserSupabase().auth.signInWithOtp({ phone: to });
      if (error) {
        flow.fail(fromSupabaseError(error, { method: "phone", online: navigator.onLine }));
        return;
      }
      onCodeSent();
      flow.settle({ text: auth.states.codeSent, tone: "ok" });
    } catch (thrown) {
      flow.fail(fromSupabaseError(thrown, { method: "phone", online: navigator.onLine }));
    }
  };

  const verifyCode = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const token = String(new FormData(e.currentTarget).get("code") ?? "").trim();
    if (!token) return;
    if (!flow.begin("phone")) return;
    const to = e164(phone);
    if (!to) {
      flow.fail(failure("unexpected", "phone"));
      return;
    }
    try {
      const { error } = await browserSupabase().auth.verifyOtp({ phone: to, token, type: "sms" });
      if (error) {
        flow.fail(fromSupabaseError(error, { method: "phone", online: navigator.onLine }));
        return;
      }
      flow.succeed();
      window.location.assign(next);
    } catch (thrown) {
      flow.fail(fromSupabaseError(thrown, { method: "phone", online: navigator.onLine }));
    }
  };

  return codeSent ? (
    <form className="auth__panel" onSubmit={verifyCode}>
      <label className="field" htmlFor="auth-code">
        <span className="field__label">{auth.fields.code}</span>
        <input id="auth-code" className="field__input auth__code" type="text" name="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={10} />
      </label>
      <button type="submit" className="btn btn--primary" disabled={flow.busy}>
        <span className="btn__label">{auth.states.verify}</span>
      </button>
    </form>
  ) : (
    <form className="auth__panel" onSubmit={sendCode}>
      <label className="field" htmlFor="auth-phone">
        <span className="field__label">{auth.fields.phone}</span>
        <input
          id="auth-phone"
          className="field__input"
          type="tel"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          placeholder="04xx xxx xxx"
          required
          value={phone}
          onChange={(e) => onPhone(e.target.value)}
        />
      </label>
      <button type="submit" className="btn btn--primary" disabled={flow.busy}>
        <span className="btn__label">{auth.methods.phone}</span>
      </button>
    </form>
  );
}
