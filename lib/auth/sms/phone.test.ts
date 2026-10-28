import { describe, expect, it } from "vitest";
import { SMS_ALLOWED_COUNTRIES, SMS_COUNTRIES, maskPhone, normalizePhone } from "./phone";

const MOBILE = { ok: true, e164: "+61412345678", digits: "61412345678", country: "AU" };

describe("normalizePhone", () => {
  it.each([
    "0412 345 678",
    "0412-345-678",
    "(04) 1234 5678",
    "+61 412 345 678",
    "61412345678",
    "+61 (0)412 345 678",
    "0061412345678",
    "0061 412 345 678",
    "\uFF10\uFF14\uFF11\uFF12\uFF13\uFF14\uFF15\uFF16\uFF17\uFF18",
    "\u202A+61\u00A0412\u00A0345\u00A0678\u202C",
    "\u200E0412 345 678\u200F",
  ])("reads %j as one Australian mobile", (input) => {
    expect(normalizePhone(input)).toEqual(MOBILE);
  });

  it("carries the number with and without the plus", () => {
    const result = normalizePhone("0412 345 678");
    expect(result.ok && result.e164).toBe(`+${result.ok && result.digits}`);
  });

  it.each(["02 9123 4567", "+61 2 9123 4567", "13 12 34", "0412 345 67", "12345678", "hello", "", "14155550123", "0412 345 678 99", "+"])("refuses %j as malformed", (input) => {
    expect(normalizePhone(input)).toEqual({ ok: false, code: "invalid_phone" });
  });

  it("refuses an over-long input before any other work", () => {
    expect(normalizePhone(`0412${" ".repeat(60)}345678`)).toEqual({ ok: false, code: "invalid_phone" });
  });

  it.each(["+1 415 555 0123", "+44 7700 900123", "0044 7700 900123"])("names %j as a country we do not text", (input) => {
    expect(normalizePhone(input)).toEqual({ ok: false, code: "country_unsupported" });
  });

  it("honours the allow-list as data", () => {
    expect(normalizePhone("0412 345 678", [])).toEqual({ ok: false, code: "country_unsupported" });
    expect(normalizePhone("0412 345 678", ["AU"])).toEqual(MOBILE);
  });

  it("allows Australia only by default", () => {
    expect(SMS_ALLOWED_COUNTRIES).toEqual(["AU"]);
    expect(Object.keys(SMS_COUNTRIES)).toEqual(["AU"]);
  });
});

describe("maskPhone", () => {
  it("shows the country code, one digit and the last three", () => {
    expect(maskPhone("+61412345678")).toBe("+61 4** *** 678");
  });

  it.each(["", "61412345678", "0412345678", "+614", "+1415555012", "+61abc345678", "+61412345678901234", "not a number"])("never lets %j through", (input) => {
    const masked = maskPhone(input);
    expect(masked).toBe("***");
  });

  it("reveals at most the first national digit and the last three of a real number", () => {
    const masked = maskPhone("+61498765432");
    expect(masked.replace(/\D/g, "")).toBe("614432");
    expect(masked).not.toContain("9876");
  });
});
