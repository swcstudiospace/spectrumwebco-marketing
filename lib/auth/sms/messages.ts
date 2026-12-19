import { auth } from "@/lib/content";
import type { AuthMessage } from "@/lib/auth/core/types";
import type { SmsCode } from "./codes";

export const smsMessages: Record<SmsCode, AuthMessage> = {
  invalid_phone: {
    text: auth.states.phoneFormat,
    tone: "error",
    action: { kind: "none", label: "Check the number" },
    retryable: true,
  },
  country_unsupported: {
    text: "We can only text Australian mobile numbers at the moment. Use another method.",
    tone: "error",
    action: { kind: "other_method", label: "Pick another method" },
    retryable: false,
  },
  otp_expired: {
    text: "That code has expired. Ask for a new one.",
    tone: "error",
    action: { kind: "retry", label: "Send a new code" },
    retryable: true,
  },
  otp_invalid: {
    // GoTrue answers a wrong and an expired code alike, so this must be true for both.
    text: "That code didn’t match, or it has expired. Check the digits, or ask for a new code.",
    tone: "error",
    action: { kind: "none", label: "Check the code" },
    retryable: true,
  },
  otp_attempts_exceeded: {
    text: "That’s five wrong codes. Ask for a new one.",
    tone: "error",
    action: { kind: "retry", label: "Send a new code" },
    retryable: true,
  },
  sms_unavailable: {
    text: "We can’t send texts right now. Pick another way in, or try again later.",
    tone: "error",
    action: { kind: "other_method", label: "Pick another method" },
    retryable: false,
  },
  captcha_failed: {
    text: "The security check didn’t pass. Refresh the page and try again.",
    tone: "error",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
};
