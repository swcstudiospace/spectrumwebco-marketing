"use client";

import type { FormEvent } from "react";
import { describe, failure } from "@/lib/auth/core/errors";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";
import { auth } from "@/lib/content";

const RECOVERY_BODY = "Enter the email on your account and we'll send you a recovery link to get back in. No password needed.";
const RECOVERY_SENT = "Check your inbox — we've sent you a recovery link.";

function toast(tone: "ok" | "error", message: string) {
  window.dispatchEvent(new CustomEvent("swc:toast", { detail: { tone, message } }));
}

export function RecoveryPanel({ flow }: { flow: AuthFlow }) {
  const requestRecovery = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("recovery-email") ?? "").trim();
    if (!email) return;
    if (!flow.begin("recovery")) return;
    try {
      const res = await fetch("/api/auth/recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("recovery failed");
      flow.settle({ text: RECOVERY_SENT, tone: "ok" });
      toast("ok", RECOVERY_SENT);
    } catch {
      const problem = failure("unexpected", "recovery");
      flow.fail(problem);
      toast("error", describe(problem).text);
    }
  };

  return (
    <form className="auth__panel" onSubmit={requestRecovery}>
      <p className="auth__hint">{RECOVERY_BODY}</p>
      <label className="field" htmlFor="auth-recovery-email">
        <span className="field__label">{auth.fields.email}</span>
        <input id="auth-recovery-email" className="field__input" type="email" name="recovery-email" autoComplete="email" required maxLength={200} />
      </label>
      <button type="submit" className="btn btn--primary" disabled={flow.busy}>
        <span className="btn__label">Send recovery link</span>
      </button>
    </form>
  );
}
