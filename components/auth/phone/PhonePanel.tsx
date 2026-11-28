"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { failure } from "@/lib/auth/core/errors";
import { recordMember } from "@/lib/auth/core/record-member";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";
import { smsFailure } from "@/lib/auth/sms/errors";
import {
  SMS_MAX_ATTEMPTS,
  attemptsLeft,
  canResend,
  canVerify,
  expiresInSeconds,
  initialOtp,
  isExpired,
  normalizeCode,
  reduceOtp,
  resendInSeconds,
  type OtpEvent,
  type OtpState,
} from "@/lib/auth/sms/otp";
import { SMS_COUNTRIES, maskPhone, normalizePhone } from "@/lib/auth/sms/phone";
import { auth } from "@/lib/content";
import { loadBrowserSupabase, preloadBrowserSupabase } from "@/lib/supabase/load-browser";
import { OtpField } from "./OtpField";
import { TurnstileWidget, turnstileEnabled } from "./TurnstileWidget";
import "./phone.css";

const HINT_ID = "auth-phone-hint";

// The clock for the countdown lines. Phones freeze timers while the visitor reads the text in another app, so
// it stops while the page is hidden and is re-read from the real clock when the page returns.
function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const refresh = () => setNow(Date.now());
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = () => {
      if (timer === undefined && document.visibilityState !== "hidden") timer = setInterval(refresh, 1000);
    };
    const stop = () => {
      clearInterval(timer);
      timer = undefined;
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        stop();
        return;
      }
      refresh();
      start();
    };
    refresh();
    start();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", refresh);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", refresh);
    };
  }, [active]);
  return [now, setNow] as const;
}

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

// A WebOTP-capable browser can hand over the code from the text on its own; never required.
type OtpRequest = CredentialRequestOptions & { otp: { transport: string[] } };

// The number and the "code sent" step live in SignIn so they survive closing and reopening the panel; the
// countdowns and attempts live here, so a remount resumes the code step without a clock.
export function PhonePanel({
  flow,
  next,
  phone,
  onPhone,
  codeSent,
  onCodeSent,
  onEditNumber,
}: {
  flow: AuthFlow;
  next: string;
  phone: string;
  onPhone: (value: string) => void;
  codeSent: boolean;
  onCodeSent: () => void;
  onEditNumber: () => void;
}) {
  const [otp, setOtp] = useState<OtpState>(() => {
    const restored = codeSent ? normalizePhone(phone) : null;
    return restored?.ok ? reduceOtp(initialOtp, { type: "restore", phone: restored.e164 }, Date.now()) : initialOtp;
  });
  // The state is also read synchronously inside event handlers that run before React re-renders.
  const otpRef = useRef(otp);
  const [code, setCode] = useState("");
  const [codeRejected, setCodeRejected] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [captchaResets, setCaptchaResets] = useState(0);
  const [now, setNow] = useNow(otp.step !== "entry" || otp.resendAvailableAt !== 0);
  useEffect(preloadBrowserSupabase, []);

  const apply = useCallback(
    (event: OtpEvent) => {
      const at = Date.now();
      const next = reduceOtp(otpRef.current, event, at);
      otpRef.current = next;
      setOtp(next);
      setNow(at);
      return next;
    },
    [setNow],
  );

  const expired = isExpired(otp, now);
  // A resend from the code step keeps the code form on screen while it is in flight.
  const inCodeStep = otp.step === "code" || otp.step === "verifying" || (otp.step === "sending" && otp.returnTo === "code");

  // Focus the field of the step on screen. Opening the panel runs inside the tap's task (a layout effect from a
  // discrete click flushes synchronously), which iOS needs to raise the keyboard; the code step replaces the
  // form that held focus, so focus would otherwise drop to the body.
  useLayoutEffect(() => {
    document.getElementById(inCodeStep ? "auth-code" : "auth-phone")?.focus();
  }, [inCodeStep]);

  useEffect(() => {
    if (!inCodeStep || otp.sentAt === null || expired || !("OTPCredential" in window)) return;
    const controller = new AbortController();
    const request: OtpRequest = { otp: { transport: ["sms"] }, signal: controller.signal };
    navigator.credentials
      .get(request)
      .then((credential) => {
        const received = credential && "code" in credential ? String(credential.code) : "";
        if (received) setCode(normalizeCode(received));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [inCodeStep, otp.sentAt, expired]);

  const send = async () => {
    const current = otpRef.current;
    const target = current.step === "code" && current.phone ? { ok: true as const, e164: current.phone } : normalizePhone(phone);
    if (!target.ok) {
      flow.fail(failure(target.code, "phone"));
      return;
    }
    if (Date.now() < current.resendAvailableAt || (turnstileEnabled && !token)) return;
    if (!flow.begin("phone")) return;
    apply({ type: "send_started", phone: target.e164 });
    const captchaToken = token;
    const settleCaptcha = () => {
      setToken(null);
      setCaptchaResets((n) => n + 1);
    };
    try {
      const client = await loadBrowserSupabase();
      const { error } = await client.auth.signInWithOtp({ phone: target.e164, options: captchaToken ? { captchaToken } : undefined });
      settleCaptcha();
      if (error) {
        const failed = await smsFailure(error, "send", { online: navigator.onLine });
        apply({ type: "send_failed", ...(failed.retryAfterSeconds !== undefined ? { retryAfterSeconds: failed.retryAfterSeconds } : {}) });
        flow.fail(failed);
        return;
      }
      apply({ type: "send_succeeded" });
      setCode("");
      setCodeRejected(false);
      onCodeSent();
      flow.settle({ text: auth.states.codeSent, tone: "ok" });
    } catch (thrown) {
      settleCaptcha();
      const failed = await smsFailure(thrown, "send", { online: navigator.onLine });
      apply({ type: "send_failed", ...(failed.retryAfterSeconds !== undefined ? { retryAfterSeconds: failed.retryAfterSeconds } : {}) });
      flow.fail(failed);
    }
  };

  const failVerify = async (error: unknown) => {
    const failed = await smsFailure(error, "verify", { online: navigator.onLine, clientExpired: isExpired(otpRef.current, Date.now()) });
    const kind = failed.code === "otp_invalid" ? "invalid" : failed.code === "otp_expired" ? "expired" : "other";
    const state = apply({ type: "verify_failed", kind });
    setCodeRejected(kind === "invalid");
    flow.fail(state.locked && kind === "invalid" ? failure("otp_attempts_exceeded", "phone") : failed);
  };

  const verify = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const current = otpRef.current;
    if (!current.phone || !canVerify(current, code, Date.now())) return;
    // A Turnstile token is single-use and the code step mounts its own widget, so verify needs that step's
    // fresh token exactly like send/resend do. Without it a captcha-enabled project refuses a correct code.
    if (turnstileEnabled && !token) return;
    if (!flow.begin("phone")) return;
    apply({ type: "verify_started" });
    const captchaToken = token;
    const settleCaptcha = () => {
      setToken(null);
      setCaptchaResets((n) => n + 1);
    };
    try {
      const client = await loadBrowserSupabase();
      const { error } = await client.auth.verifyOtp({ phone: current.phone, token: code, type: "sms", options: captchaToken ? { captchaToken } : undefined });
      settleCaptcha();
      if (error) {
        await failVerify(error);
        return;
      }
      void recordMember();
      flow.succeed();
      window.location.assign(next);
    } catch (thrown) {
      settleCaptcha();
      await failVerify(thrown);
    }
  };

  const submitNumber = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void send();
  };

  const editNumber = () => {
    if (flow.busy) return;
    apply({ type: "edit_number" });
    onEditNumber();
    setCode("");
    setCodeRejected(false);
    flow.reset();
  };

  if (inCodeStep) {
    const left = expiresInSeconds(otp, now);
    const wait = resendInSeconds(otp, now);
    return (
      <form className="auth__panel auth-phone" onSubmit={verify}>
        <div className="auth-phone__row">
          <span>
            Code sent to <span className="auth-phone__number" data-auth="masked-phone">{maskPhone(otp.phone ?? "")}</span>
          </span>
          <button type="button" className="auth-phone__link text-link" data-auth="edit-number" onClick={editNumber} disabled={flow.busy}>
            Edit number
          </button>
        </div>
        <OtpField value={code} onChange={(next) => { setCode(next); setCodeRejected(false); }} disabled={otp.locked || expired} invalid={codeRejected} describedBy={HINT_ID} />
        <button type="submit" className="btn btn--primary" disabled={flow.busy || !canVerify(otp, code, now) || (turnstileEnabled && !token)}>
          <span className="btn__label">{auth.states.verify}</span>
        </button>
        <div className="auth-phone__meta" id={HINT_ID}>
          {left === null ? null : (
            <p data-auth="expiry" data-expired={expired}>
              {expired ? "This code has expired." : `Code expires in ${clock(left)}.`}
            </p>
          )}
          {otp.attempts > 0 ? (
            <p data-auth="attempts">{otp.locked ? "No attempts left." : `${attemptsLeft(otp)} of ${SMS_MAX_ATTEMPTS} attempts left.`}</p>
          ) : null}
        </div>
        <TurnstileWidget onToken={setToken} onError={() => flow.fail(failure("captcha_failed", "phone"))} resetSignal={captchaResets} />
        {turnstileEnabled && !token ? <p className="auth-phone__hint">Complete the security check to continue.</p> : null}
        <button type="button" className="btn btn--secondary auth-phone__resend" data-auth="resend" disabled={flow.busy || !canResend(otp, now) || (turnstileEnabled && !token)} onClick={() => void send()}>
          <span className="btn__label">{wait > 0 ? `Resend in ${wait}s` : "Resend code"}</span>
        </button>
      </form>
    );
  }

  const wait = resendInSeconds(otp, now);
  const needsToken = turnstileEnabled && !token;
  return (
    <form className="auth__panel auth-phone" onSubmit={submitNumber}>
      <label className="field" htmlFor="auth-phone">
        <span className="field__label">{auth.fields.phone}</span>
        <input
          id="auth-phone"
          className="field__input"
          type="tel"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          enterKeyHint="send"
          placeholder={SMS_COUNTRIES.AU.example}
          maxLength={40}
          required
          value={phone}
          onChange={(e) => onPhone(e.target.value)}
        />
      </label>
      <button type="submit" className="btn btn--primary" disabled={flow.busy || wait > 0 || needsToken}>
        <span className="btn__label">{auth.methods.phone}</span>
      </button>
      <TurnstileWidget onToken={setToken} onError={() => flow.fail(failure("captcha_failed", "phone"))} resetSignal={captchaResets} />
      {wait > 0 ? (
        <p className="auth-phone__hint" data-auth="cooldown">
          You can ask for another code in {wait}s.
        </p>
      ) : null}
      {needsToken ? <p className="auth-phone__hint">Complete the security check to continue.</p> : null}
      <p className="auth-phone__hint">
        The text carries your code only. Message and data rates may apply.{" "}
        <Link href="/privacy" className="text-link">
          Privacy Policy
        </Link>
      </p>
    </form>
  );
}
