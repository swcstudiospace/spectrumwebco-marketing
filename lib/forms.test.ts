import { describe, expect, it } from "vitest";
import { bookingFields, bookingSchema, contactFields, contactSchema } from "@/lib/forms";

const bookingValues = {
  name: "Priya Raman",
  email: "priya@example.com",
  company: "Acme",
  phone: "+61 400 000 000",
  topic: "ship",
  notes: "",
  website: "",
  smsOptIn: true,
  consent: true,
};

describe("bookingSchema matches the meetings route rules", () => {
  it("accepts a complete valid submission", () => {
    expect(bookingSchema.safeParse(bookingValues).success).toBe(true);
  });

  it("rejects a two-character-or-shorter name", () => {
    expect(bookingFields.name.safeParse("A").success).toBe(false);
    expect(bookingFields.name.safeParse("Al").success).toBe(true);
  });

  it("rejects a malformed email and a malformed phone, but allows a blank phone", () => {
    expect(bookingFields.email.safeParse("not-an-email").success).toBe(false);
    expect(bookingFields.phone.safeParse("call-me").success).toBe(false);
    expect(bookingFields.phone.safeParse("").success).toBe(true);
  });

  it("requires consent", () => {
    expect(bookingFields.consent.safeParse(false).success).toBe(false);
    expect(bookingSchema.safeParse({ ...bookingValues, consent: false }).success).toBe(false);
  });

  it("keeps the honeypot field in the schema so it posts through", () => {
    expect(bookingSchema.shape).toHaveProperty("website");
  });
});

describe("contactSchema matches the contact route rules", () => {
  it("accepts email contact with a blank phone", () => {
    expect(
      contactSchema.safeParse({ name: "", email: "a@example.com", phone: "", preferred: "email", need: "ship", message: "Hello", company: "" }).success,
    ).toBe(true);
  });

  it("rejects a short message", () => {
    expect(contactFields.message.safeParse("x").success).toBe(false);
  });

  it("requires a phone number when the reader asks to be called", () => {
    expect(
      contactSchema.safeParse({ name: "", email: "a@example.com", phone: "", preferred: "call", need: "ship", message: "Hello", company: "" }).success,
    ).toBe(false);
    expect(
      contactSchema.safeParse({ name: "", email: "a@example.com", phone: "0400 000 000", preferred: "call", need: "ship", message: "Hello", company: "" }).success,
    ).toBe(true);
  });

  it("keeps the honeypot field in the schema so it posts through", () => {
    expect(contactSchema.shape).toHaveProperty("company");
  });
});
