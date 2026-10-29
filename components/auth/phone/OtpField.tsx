"use client";

import { normalizeCode } from "@/lib/auth/sms/otp";
import { auth } from "@/lib/content";

// One input rather than six boxes, so one-time-code autofill and paste keep working. No maxLength: it would
// cut a spaced paste ("482 915") before normalizeCode can read it.
export function OtpField({
  value,
  onChange,
  disabled,
  invalid,
  describedBy,
}: {
  value: string;
  onChange: (code: string) => void;
  disabled: boolean;
  invalid: boolean;
  describedBy: string;
}) {
  return (
    <label className="field" htmlFor="auth-code">
      <span className="field__label">{auth.fields.code}</span>
      <input
        id="auth-code"
        className="field__input auth__code"
        type="text"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        enterKeyHint="done"
        autoCapitalize="off"
        spellCheck={false}
        required
        value={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(normalizeCode(e.target.value))}
      />
    </label>
  );
}
