import { auth } from "@/lib/content";
import type { AuthMessage } from "../core/types";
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
    text: "That code isn’t right. Check it and try again.",
    tone: "error",
    action: { kind: "none", label: "Check the code" },
    retryable: true,
  },
  otp_attempts_exceeded: {
    text: "Too many wrong codes. Wait a few minutes, then ask for a new one.",
    tone: "error",
    action: { kind: "wait", label: "Wait a few minutes" },
    retryable: false,
  },
  sms_unavailable: {
    text: "We couldn’t send a text just now. Try again shortly, or pick another method.",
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
