import { z } from "zod";

// Shared client-side field schemas for the two TanStack Form adoptions
// (/book BookingFlow, /contact ContactForm). They mirror the server-side
// validation in app/api/meetings/route.ts and app/api/contact/route.ts and
// never replace it: the API routes re-validate every field (EC-04/REG-04 for
// booking, invalid_fields for contact). Client errors only improve
// focus/error association; server errors still own the outcome.
//
// The EMAIL/PHONE literals mirror lib/http.ts (kept local so this client-safe
// module does not pull server body/auth code into the browser bundle).
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_PATTERN = /^\+?[0-9()\s-]{6,24}$/;

const trimmed = (max: number) => z.string().trim().max(max);

export const bookingFields = {
  name: trimmed(120).min(2, { error: "Enter your name (at least 2 characters)." }),
  email: trimmed(200).refine((value) => EMAIL_PATTERN.test(value), { error: "Enter a valid email address." }),
  company: trimmed(120),
  phone: trimmed(40).refine((value) => value === "" || PHONE_PATTERN.test(value), {
    error: "Enter a valid phone number, or leave it blank.",
  }),
  topic: z.string().max(40),
  notes: trimmed(2000),
  // Honeypot: the server ignores any value here (it replies as if booked).
  website: z.string().max(200),
  smsOptIn: z.boolean(),
  consent: z.boolean().refine((value) => value === true, { error: "Please accept the privacy policy to book." }),
} as const;

export const bookingSchema = z.object(bookingFields);
export type BookingValues = z.infer<typeof bookingSchema>;

export const contactFields = {
  name: trimmed(120),
  email: trimmed(200).refine((value) => EMAIL_PATTERN.test(value), { error: "Enter a valid email address." }),
  phone: trimmed(40).refine((value) => value === "" || PHONE_PATTERN.test(value), {
    error: "Enter a valid phone number, or leave it blank.",
  }),
  preferred: z.enum(["email", "call"]),
  need: z.string().max(40),
  message: z.string().trim().min(2, { error: "Write a message (at least 2 characters)." }).max(5000),
  // Honeypot: the server ignores any value here.
  company: z.string().max(200),
} as const;

// Cross-field rule from the contact route: "call" me back requires a phone.
export const contactSchema = z
  .object(contactFields)
  .refine((value) => value.preferred !== "call" || PHONE_PATTERN.test(value.phone), {
    error: "Add a phone number so we can call you.",
    path: ["phone"],
  });
export type ContactValues = z.infer<typeof contactSchema>;

// TanStack Form stores validator failures as Zod issue objects
// ({ code, path, message }), not as plain strings. Render the issue's
// message; anything else (a string from a hand-written validator) passes
// through, and unrecognised shapes render nothing rather than crashing.
export function issueMessage(error: unknown): string | undefined {
  if (typeof error === "string" && error) return error;
  if (typeof error === "object" && error !== null && "message" in error) {
    const { message } = error as { message: unknown };
    return typeof message === "string" && message ? message : undefined;
  }
  return undefined;
}
