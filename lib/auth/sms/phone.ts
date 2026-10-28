import { auMobile } from "@/lib/phone";

// Pure and free of node: imports: the phone panel and the Send SMS hook share this one decision.
// Each country supplies the digits (country code first, no plus) of a number it accepts, or null.
export const SMS_COUNTRIES = {
  AU: { dial: "61", example: "0412 345 678", national: auMobile },
} as const satisfies Record<string, { dial: string; example: string; national: (cleaned: string) => string | null }>;

export type SmsCountryCode = keyof typeof SMS_COUNTRIES;

// Australia only: international numbers are where SMS pumping fraud happens. Widening this is an owner decision.
export const SMS_ALLOWED_COUNTRIES: readonly SmsCountryCode[] = ["AU"];

export type PhoneCheck = { ok: true; e164: string; digits: string; country: SmsCountryCode } | { ok: false; code: "invalid_phone" | "country_unsupported" };

const MAX_INPUT_LENGTH = 40;
// Direction marks and embeds that contact-card copies add (NFKC already turns a no-break space into a space).
const INVISIBLE = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const SEPARATORS = /[\s\-.()]/g;
const FOREIGN_E164 = /^\+[1-9]\d{7,14}$/;

const COUNTRIES = Object.entries(SMS_COUNTRIES) as [SmsCountryCode, (typeof SMS_COUNTRIES)[SmsCountryCode]][];

export function normalizePhone(input: string, allowed: readonly SmsCountryCode[] = SMS_ALLOWED_COUNTRIES): PhoneCheck {
  if (input.length > MAX_INPUT_LENGTH) return { ok: false, code: "invalid_phone" };
  const cleaned = input.normalize("NFKC").replace(INVISIBLE, "").replace(SEPARATORS, "").replace(/^00/, "+");

  for (const [country, { dial, national }] of COUNTRIES) {
    const digits = national(cleaned);
    if (digits) return allowed.includes(country) ? { ok: true, e164: `+${digits}`, digits, country } : { ok: false, code: "country_unsupported" };
    // +61 followed by a landline is Australian but not textable: say it is malformed, not foreign.
    if (cleaned.startsWith(`+${dial}`)) return { ok: false, code: "invalid_phone" };
  }
  return { ok: false, code: FOREIGN_E164.test(cleaned) ? "country_unsupported" : "invalid_phone" };
}

const MASK_FALLBACK = "***";

// Country code, first national digit and last three digits: "+61 4** *** 678". Anything else shows no digit at all.
export function maskPhone(e164: string): string {
  for (const [, { dial }] of COUNTRIES) {
    if (!e164.startsWith(`+${dial}`)) continue;
    const national = e164.slice(dial.length + 1);
    return /^\d{7,12}$/.test(national) ? `+${dial} ${national[0]}** *** ${national.slice(-3)}` : MASK_FALLBACK;
  }
  return MASK_FALLBACK;
}
